import { useEffect, useState } from "react";

const SECTIONS = [
  { tag: "social", title: "Social media posts", lead: "Pick a design, choose a product from our range and add your logo." },
  { tag: "banner", title: "Website banners", lead: "Ready-sized banners for your shop's home page." },
  { tag: "brochure", title: "Brochures and price lists", lead: "Our brochure with your logo and your own prices, ready to print." },
];

const USER_KEY = "toolkit-muzekit-user";
// The brochure's contact line is one line; the posts' is two.
const isBrochure = (t) => t.tags.includes("brochure");

function Card({ t, action, onOpen }) {
  return (
    <button type="button" className="card" onClick={onOpen}>
      <span className="thumb" style={{ aspectRatio: `${t.width} / ${t.height}` }}>
        {t.thumbnail ? <img src={t.thumbnail} alt="" loading="lazy" /> : <span>Preview is being made</span>}
      </span>
      <span className="card-body">
        <strong>{t.name}</strong>
        <small>
          {t.width} × {t.height}
          {t.pages > 1 ? ` · ${t.pages} pages` : ""}
        </small>
        <span className="button">{action}</span>
      </span>
    </button>
  );
}

// The templates: the reseller's saved designs first, then yours by section.
export default function Toolkit({ onOpen, refresh }) {
  const [templates, setTemplates] = useState(null);
  const [designs, setDesigns] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/templates")
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error?.message ?? "The templates could not be loaded");
        setTemplates(body.templates);
      })
      .catch((e) => setError(e.message));
  }, []);

  // Read again each time the editor closes, so a design saved a moment ago shows.
  useEffect(() => {
    const user = localStorage.getItem(USER_KEY);
    if (!user) return;
    fetch(`/api/my-designs?user=${user}`)
      .then((r) => r.json())
      .then((b) => setDesigns(b.designs ?? []))
      .catch(() => {});
  }, [refresh]);

  return (
    <main>
      <section className="hero">
        <p className="kicker">Marketing toolkit</p>
        <h1>Marketing made for your Acme range</h1>
        <p>Customise our social posts, banners and brochures with your own logo, products and prices. Download and use them straight away.</p>
      </section>

      {error ? <p className="notice">{error}</p> : null}

      {designs.length ? (
        <section className="section">
          <h2>Your designs</h2>
          <p className="lead">Carry on where you left off.</p>
          <div className="grid">
            {designs.map((t) => (
              <Card key={t.id} t={t} action="Open" onOpen={() => onOpen({ id: t.id })} />
            ))}
          </div>
        </section>
      ) : null}

      {SECTIONS.map((s) => {
        const list = (templates ?? []).filter((t) => t.tags.includes(s.tag));
        return (
          <section className="section" key={s.tag}>
            <h2>{s.title}</h2>
            <p className="lead">{s.lead}</p>
            {templates === null && !error ? <p className="muted">Loading…</p> : null}
            {templates !== null && !list.length ? <p className="muted">No designs here yet.</p> : null}
            <div className="grid">
              {list.map((t) => (
                <Card key={t.id} t={t} action={isBrochure(t) ? "Add your logo and prices" : "Customise"} onOpen={() => onOpen({ id: t.key ?? t.id, fresh: true, oneLine: isBrochure(t) })} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

export { USER_KEY };
