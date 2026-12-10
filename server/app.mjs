// The starter's backend: the part your own server does. It keeps the Muzekit
// secret key, opens editor sessions, and serves two pages:
//   /      the reseller toolkit (your customers fill in your templates)
//   /team  your marketing team (which templates resellers get, what they made)
// server/index.mjs starts it; test/server.test.mjs runs it with Muzekit stubbed.
import express from "express";
import { API, KEY, SDK, TAG, TEAM_EMAIL } from "./config.mjs";
import { catalog, RESELLER } from "./catalog.mjs";

export const app = express();
app.use(express.json());

async function muzekit(path, init = {}) {
  if (!KEY) throw Object.assign(new Error("MUZEKIT_SECRET_KEY is missing: add your editor's Test key to the env file"), { status: 500 });
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...init.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body?.error?.message ?? `Muzekit answered ${res.status}`), { status: res.status, code: body?.error?.code });
  return body;
}

const fail = (res, error) => res.status(error.status ?? 502).json({ error: { code: error.code ?? "error", message: error.message } });
const route = (fn) => (req, res) => fn(req, res).catch((error) => fail(res, error));

const card = (t) => ({
  id: t.id,
  key: t.external_id,
  name: t.name,
  description: t.description,
  tags: t.tags,
  width: t.width,
  height: t.height,
  pages: t.page_count,
  thumbnail: t.thumbnail_url,
  updatedAt: t.updated_at,
  // A reseller's copy names the template it came from.
  source: t.source_template ?? null,
});

// What a reseller gets in the editor. Fill mode: the layout is locked and
// only the template's parameters change (texts, the product, the logo).
// Stock, share links and the editor's own template picker are off, and
// downloads are PNG, JPG and PDF. The team page shows this too.
const RESELLER_EDITOR = {
  mode: "fill",
  features: { templates: false, stock: false, share: false, developer: false },
  formats: ["png", "jpg", "pdf"],
};

// The team previews templates as a stand-in reseller, so the previews never
// mix with a real reseller's designs.
const PREVIEW_USER = { id: "team-preview", name: "Team preview" };

app.get("/api/me", (_req, res) =>
  res.json({ id: RESELLER.id, name: RESELLER.name, logoUrl: RESELLER.logoUrl, contact: RESELLER.contact, sdk: SDK }),
);

app.get("/api/catalog", (_req, res) => res.json(catalog()));

// ---- Reseller page ---------------------------------------------------------

// The toolkit: every template your team tagged "toolkit".
app.get(
  "/api/templates",
  route(async (_req, res) => {
    const list = await muzekit(`/templates?tag=${TAG}&limit=100`);
    res.json({ templates: list.data.map(card) });
  }),
);

// What this reseller already made (their own copies), newest first.
// The demo takes the Muzekit user id from the browser. In your app, read it
// from the signed-in reseller's record (the session route returns it), so
// nobody can list another reseller's designs.
app.get(
  "/api/my-designs",
  route(async (req, res) => {
    const user = String(req.query.user ?? "");
    if (!/^usr_[A-Za-z0-9]+$/.test(user)) return res.json({ designs: [] });
    const list = await muzekit(`/templates?user=${user}&limit=24`);
    res.json({ designs: list.data.map(card) });
  }),
);

// Opens an editor session.
//   as "reseller": the signed-in reseller fills in a template (the default)
//   as "team":     your team makes and edits templates, signed in as themselves
//   as "preview":  the team tries a template as a reseller would
//   as "view":     the team looks at a reseller's design, read-only
// In your app, check the signed-in person's role before "team", "preview" and "view".
app.post(
  "/api/muzekit-session",
  route(async (req, res) => {
    const { template, as = "reseller", user } = req.body ?? {};
    let body;
    if (as === "team") {
      // Team sign-in: the editor asks for the member's email and a code, then
      // opens with their role on your Muzekit team (owners, admins and
      // designers edit, reviewers look). Their saves change your templates.
      // In your app, pass the email of the staff member signed in to it, as
      // here with TEAM_EMAIL. Turn it on under Settings in Muzekit.
      body = { team: TEAM_EMAIL ? { email: TEAM_EMAIL } : true, ...(template && { template: String(template) }) };
    } else if (as === "view") {
      if (!template || !/^[\w.-]{1,100}$/.test(String(user ?? ""))) return res.status(400).json({ error: { code: "invalid_request", message: "view needs a template and its reseller" } });
      body = { user: { id: String(user) }, mode: "view", template: String(template), formats: ["png", "pdf"] };
    } else {
      body = {
        user: as === "preview" ? PREVIEW_USER : { id: RESELLER.id, name: RESELLER.name, email: RESELLER.email },
        ...RESELLER_EDITOR,
        ...(template && { template: String(template) }),
        labels: { "muzekit.templates": "Toolkit" },
      };
    }
    const session = await muzekit("/sessions", { method: "POST", body: JSON.stringify(body) });
    res.json({ client_secret: session.client_secret, user: session.user?.id ?? null });
  }),
);

// ---- Team page -------------------------------------------------------------
// In your app these routes sit behind your staff sign-in.

// Every template in your editor, with the fields a reseller can change and
// whether it is in the toolkit.
app.get(
  "/api/team/templates",
  route(async (_req, res) => {
    const [list, workspace] = await Promise.all([muzekit("/templates?limit=100"), muzekit("/workspace")]);
    const templates = await Promise.all(
      list.data.map(async (t) => {
        const params = await muzekit(`/templates/${t.id}/parameters`).catch(() => ({ data: [] }));
        const fields = [...new Map(params.data.map((p) => [p.key.replace(/^page\d+@/, ""), p.type])).entries()].map(([key, type]) => ({ key, type }));
        return { ...card(t), inToolkit: t.tags.includes(TAG), fields, dashboardUrl: t.dashboard_url };
      }),
    );
    res.json({ templates, dashboard: workspace.dashboard_url, reseller: RESELLER_EDITOR, tag: TAG });
  }),
);

// Puts a template in the toolkit or takes it out (its "toolkit" tag).
app.post(
  "/api/team/templates/:id/toolkit",
  route(async (req, res) => {
    const id = String(req.params.id);
    if (!/^tpl_[A-Za-z0-9]+$/.test(id)) return res.status(400).json({ error: { code: "invalid_request", message: "Not a template id" } });
    const t = await muzekit(`/templates/${id}`);
    const tags = req.body?.on ? [...new Set([...t.tags, TAG])] : t.tags.filter((x) => x !== TAG);
    const updated = await muzekit(`/templates/${id}`, { method: "PATCH", body: JSON.stringify({ tags }) });
    res.json({ inToolkit: updated.tags.includes(TAG) });
  }),
);

// Your resellers and the designs they made, most recently active first.
app.get(
  "/api/team/resellers",
  route(async (_req, res) => {
    const users = (await muzekit("/users?limit=50")).data.filter((u) => u.external_id !== PREVIEW_USER.id);
    const resellers = await Promise.all(
      users.map(async (u) => {
        const designs = await muzekit(`/templates?user=${u.id}&limit=12`).catch(() => ({ data: [] }));
        return { id: u.id, externalId: u.external_id, name: u.name ?? u.external_id, lastActive: u.last_active_at, designs: designs.data.map(card) };
      }),
    );
    resellers.sort((a, b) => String(b.lastActive ?? "").localeCompare(String(a.lastActive ?? "")));
    res.json({ resellers });
  }),
);

export { API, KEY };
