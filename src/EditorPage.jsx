import { useEffect, useRef, useState } from "react";
import CataloguePanel from "./CataloguePanel.jsx";
import { USER_KEY } from "./Toolkit.jsx";

function loadSdk(src) {
  if (window.Muzekit) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("The editor script could not be loaded"));
    document.head.appendChild(s);
  });
}

// A key is "product_image" on a one-page design and "page2@product_image" on
// a design with several pages.
const isKey = (key, name) => key === name || key?.endsWith(`@${name}`);

// open: { id, as, user, fresh, oneLine }, from App.jsx. as is "reseller"
// (fill in a template), "team" (a team member makes or edits templates),
// "preview" (the team tries one as a reseller) or "view" (the team looks at
// a reseller's design). No id with "team" starts a new template.
export default function EditorPage({ open, me, onClose, backLabel = "← All templates" }) {
  const { id, as = "reseller", user, fresh, oneLine } = open;
  const view = as === "view";
  const team = as === "team";
  const el = useRef(null);
  const editor = useRef(null);
  const meRef = useRef(me);
  meRef.current = me;
  const [ready, setReady] = useState(false);
  const [hasProduct, setHasProduct] = useState(false);
  const [layerSelected, setLayerSelected] = useState(false);
  const selected = useRef([]);
  const answerPick = useRef(null);
  const fileInput = useRef(null);
  // What the editor is waiting for: "product" (the panel answers) or "logo".
  const [picking, setPicking] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    let gone = false;

    if (!me) return;
    loadSdk(me.sdk)
      .then(() => {
        if (gone) return;
        editor.current = window.Muzekit.mount(el.current, {
          fetchClientSecret: async () => {
            const res = await fetch("/api/muzekit-session", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ template: id, as, user }),
            });
            const body = await res.json();
            if (!res.ok) throw new Error(body.error?.message ?? "The editor session could not be opened");
            if (body.user && as === "reseller") localStorage.setItem(USER_KEY, body.user);
            return body.client_secret;
          },
          // "Replace image" asks this page: a product comes from the catalogue
          // panel, the logo from the reseller's account. The form's Replace
          // button names its field (ask.key); on the canvas, the selection
          // does. Your team gets the editor's own uploads and stock instead.
          ...(!team && {
            assetPicker: {
              image: (ask) =>
                new Promise((resolve) => {
                  answerPick.current?.(null);
                  answerPick.current = resolve;
                  const logo = ask?.key ? isKey(ask.key, "your_logo") : selected.current.some((s) => isKey(s.key, "your_logo"));
                  setPicking(logo ? "logo" : "product");
                }),
            },
          }),
          on: {
            ready: async () => {
              const ed = editor.current;
              const { parameters = [] } = await ed.getParameters();
              setHasProduct(parameters.some((p) => isKey(p.key, "product_image")));
              const who = meRef.current;
              // A fresh template gets the reseller's own logo and contact line at once.
              if (fresh && !view && who) await ed.setParameters({ your_logo: who.logoUrl, contact: who.contact.replace(/\n/g, oneLine ? "  ·  " : "\n") });
              setReady(true);
            },
            selectionChange: (e) => {
              selected.current = e.selected ?? [];
              setLayerSelected(selected.current.some((s) => isKey(s.key, "product_image")));
            },
            save: () => setStatus(team ? "Saved to your templates" : "Saved to your designs"),
            // Team sign-in: who is in the editor, with their role on your team.
            teamSignIn: ({ email, role }) => setStatus(`Signed in as ${email} (${role})`),
            teamSignOut: () => setStatus("Signed out"),
            change: (e) => e.dirty && setStatus("Unsaved changes"),
            download: (e) => setStatus(`Downloaded ${String(e.format).toUpperCase()}`),
            error: (e) => setError(`${e.code}: ${e.message}`),
          },
        });
      })
      .catch((e) => setError(e.message));

    return () => {
      gone = true;
      editor.current?.destroy();
      editor.current = null;
    };
  }, [id, as, user, me?.sdk]);

  const answer = (result) => {
    answerPick.current?.(result);
    answerPick.current = null;
    setPicking(null);
  };

  // The demo hands the file over as a data: URL. On your site this would
  // be the address of the logo on their own storage (an https URL).
  const uploadLogo = (file) => {
    if (!file) return;
    if (file.size > 1_400_000) return setError("Use a logo under 1.4 MB");
    const reader = new FileReader();
    reader.onload = () => {
      answer({ url: reader.result, fileName: file.name });
      setStatus("Logo replaced");
    };
    reader.readAsDataURL(file);
  };

  const choose = async (product, colour) => {
    // The editor asked for an image (Replace image, or Photos): answer it.
    // The name and code follow the picture.
    if (picking === "product") {
      answer({ url: colour.image, fileName: `${product.code}-${colour.code}.jpg` });
      await editor.current.setParameters({ product_name: product.name, product_code: `${product.code} · ${colour.name}` });
      return setStatus(`${product.code} ${colour.name} placed`);
    }
    const { applied = [] } = await editor.current.setParameters({
      product_image: colour.image,
      product_name: product.name,
      product_code: `${product.code} · ${colour.name}`,
    });
    setStatus(applied.length ? `${product.code} ${colour.name} placed` : "This design has no product slot");
  };

  return (
    <div className="editor-page">
      <div className="editor-bar">
        <button type="button" className="back" onClick={onClose}>
          {backLabel}
        </button>
        <span className="muted">{status}</span>
      </div>
      {error ? <p className="notice">{error}</p> : null}
      <div className="editor-row">
        <div className="editor-frame" ref={el} />
        {!view && !team && hasProduct ? <CataloguePanel ready={ready} layerSelected={layerSelected || picking === "product"} onChoose={choose} /> : null}
      </div>
      {picking === "logo" ? (
        <div className="logo-pick" onClick={() => answer(null)}>
          <div className="logo-pick-box" onClick={(e) => e.stopPropagation()}>
            <strong>Your logo</strong>
            <small>Use the logo on your Acme account, or upload another one.</small>
            <button type="button" className="logo-option" onClick={() => answer({ url: me.logoUrl, fileName: "logo.svg" })}>
              <img src={me.logoUrl} alt="" />
              <span>{me.name}</span>
            </button>
            <button type="button" className="logo-upload" onClick={() => fileInput.current?.click()}>
              Upload a logo
            </button>
            <input ref={fileInput} type="file" hidden accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={(e) => uploadLogo(e.target.files?.[0])} />
            <button type="button" className="logo-cancel" onClick={() => answer(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
