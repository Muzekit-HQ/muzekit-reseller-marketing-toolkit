import { useEffect, useState } from "react";

const TYPE = { text: "Text", image: "Image", video: "Video" };
const ago = (iso) => {
  if (!iso) return "not yet";
  const m = Math.round((Date.now() - new Date(iso)) / 60000);
  if (m < 60) return m <= 1 ? "just now" : `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};

// What resellers get in the editor, read from the server's session settings.
function ResellerRules({ rules }) {
  if (!rules) return null;
  const off = Object.entries(rules.features)
    .filter(([, on]) => !on)
    .map(([k]) => ({ templates: "template picker", stock: "stock photos", share: "share links", developer: "developer tools" })[k] ?? k);
  return (
    <ul className="rules">
      <li>
        <strong>Fill in only.</strong> Resellers change the fields you marked as parameters. The layout, colours and anything you locked stay as you made them.
      </li>
      <li>
        <strong>Their own copy.</strong> The first change saves a copy for that reseller. Your template never changes.
      </li>
      <li>
        <strong>Downloads:</strong> {rules.formats.map((f) => f.toUpperCase()).join(", ")}.
      </li>
      <li>
        <strong>Turned off:</strong> {off.join(", ")}.
      </li>
    </ul>
  );
}

function Switch({ on, busy, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" disabled={busy} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

// The marketing team's page: make and edit templates here (team sign-in:
// the editor asks for a Muzekit team email and a code, then opens with that
// member's role), choose which ones resellers get, and see what they made.
export default function Team({ onOpen, refresh }) {
  const [data, setData] = useState(null);
  const [resellers, setResellers] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  // Loaded again when the editor closes: a template made or changed there shows at once.
  useEffect(() => {
    fetch("/api/team/templates")
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error?.message ?? "The templates could not be loaded");
        setData(body);
      })
      .catch((e) => setError(e.message));
  }, [refresh]);

  useEffect(() => {
    fetch("/api/team/resellers")
      .then((r) => r.json())
      .then((b) => setResellers(b.resellers ?? []))
      .catch(() => setResellers([]));
  }, [refresh]);

  const toggle = async (t, on) => {
    setBusy(t.id);
    try {
      const r = await fetch(`/api/team/templates/${t.id}/toolkit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ on }),
      });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error?.message ?? "Could not change the toolkit");
      setData((d) => ({ ...d, templates: d.templates.map((x) => (x.id === t.id ? { ...x, inToolkit: body.inToolkit } : x)) }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  const shared = data?.templates.filter((t) => t.inToolkit).length ?? 0;
  const names = new Map(data?.templates.map((t) => [t.id, t.name]) ?? []);

  return (
    <main>
      <section className="hero">
        <p className="kicker">Marketing team</p>
        <h1>Templates for your resellers</h1>
        <p>Make and edit templates right here, choose which ones resellers get, and see what they made with them.</p>
      </section>

      {error ? <p className="notice">{error}</p> : null}

      <section className="section two-sides">
        <div>
          <h2>What your team can do</h2>
          <p className="lead">Everyone on your Muzekit team, with their own role.</p>
          <ul className="rules">
            <li>
              <strong>Sign in with a code.</strong> The editor asks for their Muzekit team email and sends a code. Nobody else gets in.
            </li>
            <li>
              <strong>Their role.</strong> Owners, admins and designers make and edit templates. Reviewers look.
            </li>
            <li>
              <strong>The whole editor.</strong> Lock layers and mark the fields resellers may change. Saves change the template itself.
            </li>
          </ul>
        </div>
        <div>
          <h2>What resellers can do</h2>
          <p className="lead">Set by your server for every reseller's editor session.</p>
          <ResellerRules rules={data?.reseller} />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Templates</h2>
            <p className="lead">{data ? `${shared} of ${data.templates.length} in the reseller toolkit.` : "Loading…"}</p>
          </div>
          <div className="row-actions">
            {data?.dashboard ? (
              <a className="button ghost" href={data.dashboard} target="_blank" rel="noreferrer">
                Muzekit dashboard ↗
              </a>
            ) : null}
            <button type="button" className="button" onClick={() => onOpen({ as: "team" })}>
              New template
            </button>
          </div>
        </div>
        <div className="rows">
          {data?.templates.map((t) => (
            <div className="row" key={t.id}>
              <span className="row-thumb">{t.thumbnail ? <img src={t.thumbnail} alt="" loading="lazy" /> : null}</span>
              <div className="row-main">
                <strong>{t.name}</strong>
                <small>
                  {t.width} × {t.height}
                  {t.pages > 1 ? ` · ${t.pages} pages` : ""}
                </small>
                <div className="fields">
                  {t.fields.length ? (
                    t.fields.map((f) => (
                      <span className="field" key={f.key} title={TYPE[f.type] ?? f.type}>
                        {f.key}
                      </span>
                    ))
                  ) : (
                    <span className="muted">No parameters: resellers can't change anything.</span>
                  )}
                </div>
              </div>
              <div className="row-actions">
                <label className="switch-label">
                  <Switch on={t.inToolkit} busy={busy === t.id} onChange={(on) => toggle(t, on)} label={`${t.name} in the reseller toolkit`} />
                  In toolkit
                </label>
                <button type="button" className="button ghost" onClick={() => onOpen({ id: t.id, as: "preview", fresh: true, oneLine: t.tags.includes("brochure") })}>
                  Preview as reseller
                </button>
                <button type="button" className="button" onClick={() => onOpen({ id: t.id, as: "team" })}>
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>What resellers made</h2>
        <p className="lead">Each reseller's own designs, newest first. Open one to see it as they left it.</p>
        {resellers === null ? <p className="muted">Loading…</p> : null}
        {resellers?.length === 0 ? <p className="muted">No reseller has opened the toolkit yet.</p> : null}
        {resellers?.map((r) => (
          <div className="reseller" key={r.id}>
            <p>
              <strong>{r.name}</strong> <span className="muted">· active {ago(r.lastActive)}</span>
            </p>
            {r.designs.length ? (
              <div className="grid small">
                {r.designs.map((d) => (
                  <button type="button" className="card" key={d.id} onClick={() => onOpen({ id: d.id, as: "view", user: r.externalId })}>
                    <span className="thumb" style={{ aspectRatio: `${d.width} / ${d.height}` }}>
                      {d.thumbnail ? <img src={d.thumbnail} alt="" loading="lazy" /> : <span>Preview is being made</span>}
                    </span>
                    <span className="card-body">
                      <strong>{d.name}</strong>
                      <small>
                        {names.has(d.source) && names.get(d.source) !== d.name ? `From ${names.get(d.source)} · ` : ""}
                        {ago(d.updatedAt)}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="muted">No designs yet.</p>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
