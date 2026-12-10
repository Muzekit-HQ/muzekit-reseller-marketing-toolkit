// Creates the starter's templates in the editor your Test key belongs to, or
// replaces their documents when they already exist. Never prints the key.
import { API, KEY } from "../server/config.mjs";
import { TEMPLATES } from "./templates.mjs";

if (!KEY) {
  console.error("MUZEKIT_SECRET_KEY is missing: add your editor's Test key to the env file first.");
  process.exit(1);
}
if (!KEY.startsWith("mk_test_")) {
  console.error("This script only runs with a Test key (mk_test_).");
  process.exit(1);
}

const call = async (path, init = {}) => {
  const res = await fetch(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...init.headers } });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
};

let failed = 0;
for (const t of TEMPLATES) {
  const found = await call(`/templates/${t.external_id}`);
  let out;
  if (found.ok) {
    const current = await call(`/templates/${t.external_id}/document`);
    out = await call(`/templates/${t.external_id}/document`, {
      method: "PUT",
      headers: { "If-Match": `"${current.body.revision}"` },
      body: JSON.stringify({ document: t.document }),
    });
    await call(`/templates/${t.external_id}`, { method: "PATCH", body: JSON.stringify({ name: t.name, tags: t.tags, description: t.description }) });
  } else {
    out = await call("/templates", { method: "POST", body: JSON.stringify(t) });
  }
  if (out.ok) console.log(`${found.ok ? "updated" : "created"}  ${t.external_id}`);
  else {
    failed++;
    console.error(`FAILED   ${t.external_id}: ${out.status} ${JSON.stringify(out.body.error ?? out.body).slice(0, 400)}`);
  }
}
process.exit(failed ? 1 : 0);
