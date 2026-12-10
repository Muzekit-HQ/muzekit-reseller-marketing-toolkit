import { useEffect, useMemo, useState } from "react";

// The supplier's product range beside the editor: categories, products and colours.
// A click on a colour puts that product in the design.
export default function CataloguePanel({ ready, layerSelected, onChoose }) {
  const [categories, setCategories] = useState([]);
  const [open, setOpen] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((b) => {
        setCategories(b.categories);
        setOpen(b.categories[0]?.name ?? null);
      });
  }, []);

  const found = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return categories.flatMap((c) => c.products).filter((p) => p.code.toLowerCase().includes(s) || p.name.toLowerCase().includes(s));
  }, [q, categories]);

  const products = found ?? categories.find((c) => c.name === open)?.products ?? [];

  return (
    <aside className={`catalogue${layerSelected ? " is-target" : ""}`}>
      <div className="catalogue-head">
        <strong>Our products</strong>
        <small>{layerSelected ? "Product selected. Click a colour to swap it." : "Click a colour to place it in your design."}</small>
        <input type="search" placeholder="Search by code or name, e.g. AW301" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {found ? null : (
        <div className="tabs">
          {categories.map((c) => (
            <button type="button" key={c.name} className={c.name === open ? "on" : ""} onClick={() => setOpen(c.name)}>
              {c.name}
            </button>
          ))}
        </div>
      )}
      <ul className="products">
        {products.map((p) => (
          <li key={p.code}>
            <img src={p.colours[0].image} alt="" loading="lazy" />
            <div>
              <strong>{p.name}</strong>
              <small>
                {p.code} · {p.spec}
              </small>
              <div className="swatches">
                {p.colours.map((c) => (
                  <button
                    type="button"
                    key={c.code}
                    title={`${p.code} in ${c.name}`}
                    aria-label={`${p.name} in ${c.name}`}
                    style={{ background: c.hex }}
                    disabled={!ready}
                    onClick={() => onChoose(p, c)}
                  />
                ))}
              </div>
            </div>
          </li>
        ))}
        {found && !products.length ? <li className="muted">No product matches “{q}”.</li> : null}
      </ul>
    </aside>
  );
}
