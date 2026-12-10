// Checks the server's Muzekit calls with the Muzekit API stubbed: no key, no
// network. Run with npm test.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

process.env.MUZEKIT_SECRET_KEY = "mk_test_stub";
process.env.MUZEKIT_API_URL = "https://muzekit.test/v1";

const calls = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (!url.startsWith("https://muzekit.test/")) return realFetch(url, init);
  const body = init.body ? JSON.parse(init.body) : null;
  calls.push({ url, method: init.method ?? "GET", auth: init.headers?.Authorization, body });
  const path = url.replace("https://muzekit.test/v1", "");
  const json = (data) => new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
  if (path === "/sessions") return json({ client_secret: "cs_stub", user: { id: "usr_stub" } });
  if (path.startsWith("/templates?tag=toolkit")) return json({ data: [{ id: "tpl_1", external_id: "toolkit-social-new-in", name: "New in", tags: ["toolkit", "social"] }] });
  if (path === "/templates/tpl_1" && init.method === "PATCH") return json({ id: "tpl_1", tags: body.tags });
  if (path === "/templates/tpl_1") return json({ id: "tpl_1", tags: ["social"] });
  return json({ data: [] });
};

let base;
let server;
before(async () => {
  const { app } = await import("../server/app.mjs");
  await new Promise((resolve) => (server = app.listen(0, "127.0.0.1", resolve)));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const post = (path, body) => realFetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const lastSession = () => calls.filter((c) => c.url.endsWith("/sessions")).at(-1);

test("a reseller gets a fill session with their own id and no key in the answer", async () => {
  const res = await post("/api/muzekit-session", { template: "toolkit-social-new-in" });
  const answer = await res.json();
  assert.equal(res.status, 200);
  assert.deepEqual(answer, { client_secret: "cs_stub", user: "usr_stub" });
  const s = lastSession();
  assert.equal(s.auth, "Bearer mk_test_stub");
  assert.equal(s.body.mode, "fill");
  assert.equal(s.body.user.id, "reseller-1042");
  assert.equal(s.body.template, "toolkit-social-new-in");
  assert.deepEqual(s.body.features, { templates: false, stock: false, share: false, developer: false });
});

test("the team gets a team session with only team and template", async () => {
  await post("/api/muzekit-session", { as: "team", template: "tpl_1" });
  const s = lastSession().body;
  assert.ok(s.team === true || typeof s.team?.email === "string");
  assert.equal(s.template, "tpl_1");
  assert.deepEqual(Object.keys(s).sort(), ["team", "template"]);
});

test("view needs a template and its reseller", async () => {
  const res = await post("/api/muzekit-session", { as: "view" });
  assert.equal(res.status, 400);
});

test("the toolkit lists templates by tag", async () => {
  const res = await realFetch(`${base}/api/templates`);
  const { templates } = await res.json();
  assert.equal(templates[0].key, "toolkit-social-new-in");
  assert.ok(calls.some((c) => c.url.includes("/templates?tag=toolkit")));
});

test("the toolkit switch adds the tag and rejects other ids", async () => {
  const res = await post("/api/team/templates/tpl_1/toolkit", { on: true });
  assert.deepEqual(await res.json(), { inToolkit: true });
  assert.deepEqual(calls.at(-1).body, { tags: ["social", "toolkit"] });
  assert.equal((await post("/api/team/templates/..%2Fsessions/toolkit", { on: true })).status, 400);
});

test("browser code never reads the secret key", () => {
  for (const file of readdirSync(new URL("../src/", import.meta.url))) {
    const code = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
    assert.ok(!/MUZEKIT_SECRET_KEY|mk_(test|live)_/.test(code), `${file} mentions the secret key`);
  }
});
