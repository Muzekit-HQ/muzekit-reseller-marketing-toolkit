import { useEffect, useState } from "react";
import AcmeLogo from "./AcmeLogo.jsx";
import Toolkit from "./Toolkit.jsx";
import Team from "./Team.jsx";
import EditorPage from "./EditorPage.jsx";

// Two pages, one for each side:
//   /      Your clients, the resellers: the toolkit. Picking a template opens it to fill in.
//   /team  Your marketing team: makes and edits templates (team sign-in in the
//          editor), picks which ones resellers get, and sees what they made.
// In your app each sits behind its own sign-in; here a switch in the header
// moves between them. The editor opens over the page and closes back to it.
const PAGES = [
  { path: "/", label: "Clients" },
  { path: "/team", label: "Team" },
];

export default function App() {
  const [me, setMe] = useState(null);
  const [path, setPath] = useState(location.pathname === "/team" ? "/team" : "/");
  const [open, setOpen] = useState(null); // { id, as, user, fresh, oneLine }
  const [closedAt, setClosedAt] = useState(0);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then(setMe)
      .catch(() => {});
    const back = () => setPath(location.pathname === "/team" ? "/team" : "/");
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (to) => {
    if (to === path) return;
    history.pushState(null, "", to + location.search);
    setPath(to);
    scrollTo(0, 0);
  };

  const close = () => {
    setOpen(null);
    setClosedAt(Date.now());
  };

  const team = path === "/team";

  return (
    <>
      <header className="site-header">
        <AcmeLogo />
        <nav className="view-switch" aria-label="Demo pages">
          {PAGES.map((p) => (
            <button type="button" key={p.path} aria-current={p.path === path ? "page" : undefined} onClick={() => go(p.path)}>
              {p.label}
            </button>
          ))}
        </nav>
        {team ? (
          <div className="account" title="Signed in as your marketing team (demo)">
            <span className="avatar">AM</span>
            <span>Acme marketing</span>
          </div>
        ) : me ? (
          <div className="account" title="The signed-in reseller (demo data)">
            <img src={me.logoUrl} alt="" />
            <span>{me.name}</span>
          </div>
        ) : null}
      </header>
      {team ? <Team onOpen={setOpen} refresh={closedAt} /> : <Toolkit onOpen={setOpen} refresh={closedAt} />}
      {open ? (
        <div className="editor-dialog" role="dialog" aria-modal="true" aria-label="Design editor">
          <EditorPage key={`${open.as}:${open.id}`} open={open} me={me} onClose={close} backLabel={team ? "← Team" : "← All templates"} />
        </div>
      ) : null}
    </>
  );
}
