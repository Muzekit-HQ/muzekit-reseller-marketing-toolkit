# AGENTS.md

Reseller Marketing Toolkit starter for [Muzekit](https://muzekit.com), a white-label image and video editor embedded in an app. An invented supplier (Acme Workwear) gives its resellers templates they brand with their own logo, products and prices. Its marketing team makes those templates and picks which ones resellers get.

Two jobs come up. Pick one:

- **Run this repo:** see [Run this starter](#run-this-starter).
- **Add the toolkit to an app the user already has:** see [Add it to an existing app](#add-it-to-an-existing-app). Use this repo as the reference; copy the parts, not the whole app.

## Ask the user for these (never guess them)

1. **Their Muzekit Test key** (`mk_test_…`, dashboard › API keys). They paste it into `.env` (or the app's server secret store) as `MUZEKIT_SECRET_KEY` themselves. Never ask for it in chat, print it, log it, commit it or put it in a URL.
2. **Team sign-in on:** dashboard › Settings (Test) › "Let your team sign in on your site". Without it, team sessions answer 403 `team_sign_in_off`. Only needed for the team page.
3. **For an existing app only:** where their product data comes from (an API, a database table, a file), how a reseller and a staff member are signed in, and which pages should hold the toolkit and the team view.

## Run this starter

```bash
npm install
cp .env.example .env              # the user pastes their Test key after MUZEKIT_SECRET_KEY=
npm run import-templates          # five templates tagged "toolkit" in the Test environment (Test keys only)
npm run dev                       # http://localhost:5173, API on 127.0.0.1:8787
npm test                          # the server routes with Muzekit stubbed; no key needed
```

- `/` is the reseller page, `/team` the team page. A switch in the header moves between them.
- Set `TEAM_EMAIL` in `.env` to a Muzekit team member's email and the team editor asks only for the code.
- Done when: the toolkit lists five templates, **Customise** opens the editor with the form, a product click fills the design, and on `/team` **Edit** asks for a code.

## Add it to an existing app

Work in this order. Each step names the file here to copy from. Keep the user's own framework, router, sign-in and styling; don't bring Vite, Express or this repo's CSS unless the app already uses them.

### 1. Server: one Muzekit helper and the key

The key is read on the server only (`server/config.mjs`). Every call is `fetch("https://api.muzekit.com/v1" + path)` with `Authorization: Bearer ${MUZEKIT_SECRET_KEY}` (`muzekit()` in `server/app.mjs`). In Next.js this is a route handler or server action, in Rails a controller, and so on. Never a `NEXT_PUBLIC_` or `VITE_` variable.

### 2. Server: the session route

`POST /api/muzekit-session` in `server/app.mjs`. It opens a session and returns only `{ client_secret, user }` to the page.

For a signed-in reseller:

```js
await muzekit("/sessions", {
  method: "POST",
  body: JSON.stringify({
    user: { id: reseller.id, name: reseller.name, email: reseller.email }, // your own stable id
    mode: "fill",
    template: templateKeyOrId, // a template's key (external_id) or tpl_ id, or the tpl_ id of a design they saved
    features: { templates: false, stock: false, share: false, developer: false },
    formats: ["png", "jpg", "pdf"],
  }),
});
```

For a staff member (only if the app has a team view):

```js
await muzekit("/sessions", {
  method: "POST",
  body: JSON.stringify({ team: { email: staff.email }, template: templateId }), // leave template out for a new one
});
```

- `user.id` is the app's own id for the reseller. Designs and uploads follow it: never a random or per-session id.
- Send `user.name` and `user.email` only when you have them: `null` or `""` answers 400.
- A team session takes only `team`, `template` and `locale`. The editor sends the member a code; who they are and their role come from Muzekit, not from your request.
- Store the returned `session.user.id` (`usr_…`) on the reseller's record. It lists their saved designs later.
- Check the signed-in person's role before opening a team, preview or view session.

### 3. Server: the template list and saved designs

- Toolkit: `GET /v1/templates?tag=toolkit&limit=100`, mapped to `{ id, key: external_id, name, width, height, thumbnail: thumbnail_url }` (`card()` in `server/app.mjs`).
- Saved designs: `GET /v1/templates?user=<the reseller's stored usr_ id>&limit=24`. Read the id from the signed-in reseller, never from the browser.
- Templates are made in the Muzekit dashboard (or by `scripts/import-templates.mjs` with `scripts/templates.mjs` as the shape). Tag them `toolkit` plus a section tag (`social`, `banner`, `brochure`).

### 4. Page: mount the editor

Copy `src/EditorPage.jsx` and adapt it. The parts that matter:

```js
// once: <script src="https://editor.muzekit.com/sdk/v1.js">
const editor = window.Muzekit.mount(element, {
  fetchClientSecret: async () => (await post("/api/muzekit-session", { template, as })).client_secret,
  assetPicker: { image: async (ask) => (isKey(ask?.key, "your_logo") ? pickLogo() : pickProduct()) }, // { url } or null
  on: {
    ready: async () => editor.setParameters({ your_logo: reseller.logoUrl, contact: reseller.contact }),
    save: () => {}, change: (e) => {}, download: (e) => {}, error: (e) => {},
    teamSignIn: ({ email, role }) => {}, teamSignOut: () => {}, // team sessions
  },
});
// leaving the page: editor.destroy()
```

- The element needs a real height: the editor fills it.
- A key is `product_image` on a one-page design and `page2@product_image` on a design with several pages: match with `key === name || key.endsWith("@" + name)`.
- Give team sessions no `assetPicker`: they use the editor's own uploads and stock.

### 5. Page: the product panel

`src/CataloguePanel.jsx` lists the range; a colour click calls

```js
editor.setParameters({ product_image: colour.image, product_name: product.name, product_code: `${product.code} · ${colour.name}` });
```

Feed it from the app's own product data (`server/catalog.mjs` is dummy data with the same shape). Product images must be public `https` URLs: Muzekit's servers fetch them for previews and downloads, so a `localhost` or signed short-lived URL breaks downloads.

### 6. Optional: the team view

`src/Team.jsx` with the `/api/team/*` routes: every template with its fields (`GET /v1/templates/{id}/parameters`), an **In toolkit** switch (`PATCH /v1/templates/{id}` with `tags`), **New template** and **Edit** (team sessions), and each reseller's designs (`GET /v1/users`, then their templates; `source_template` names the template a copy came from). Put the page and its routes behind the app's staff sign-in.

### 7. Check it

- The app's own tests and build pass. `test/server.test.mjs` here shows how to test the session route with Muzekit stubbed.
- With the user's Test key on `localhost`: the template list loads, a template opens as a form, a product click fills it, the logo is in place, PNG and PDF download.
- Search the browser bundle and the repo for `mk_test_`, `mk_live_` and `MUZEKIT_SECRET_KEY`: only server code and `.env.example` may name the variable.

## Rules

- The secret key stays on the server. Never in browser code, a public env variable, a URL or the repo.
- Test keys (`mk_test_…`) open the editor on http://localhost, 127.0.0.1 and private network addresses, and on domains listed under Test domains. A deployed app needs a Live key (`mk_live_…`) and its https origin under Live domains (dashboard › Custom Domains). Turn on team sign-in in Live too.
- Images put into a design (products, logos) must be public https addresses.
- A reseller session never changes a template: their first change saves their own copy. Team sessions change the template itself.
- `npm run import-templates` refuses Live keys. Copy templates from Test to Live in the dashboard.
- The demo's team routes have no sign-in, so the API listens on 127.0.0.1 only. Set `HOST` only once they are behind a staff sign-in.
- Billing, API keys and deleting an editor are done in the Muzekit dashboard only.

## Files

- `server/app.mjs`: all routes. Reseller: `/api/me`, `/api/catalog`, `/api/templates` (tag `toolkit`), `/api/my-designs`, `/api/muzekit-session` (`as`: reseller, team, preview or view). Team: `/api/team/templates`, `/api/team/templates/:id/toolkit`, `/api/team/resellers`. `RESELLER_EDITOR` holds the reseller session rules.
- `server/index.mjs`: starts the API on 127.0.0.1:8787 (`HOST`, `PORT`).
- `server/config.mjs`: the key, API and SDK addresses, the asset base, the toolkit tag and `TEAM_EMAIL`.
- `server/catalog.mjs`: dummy product range and the signed-in reseller. Replace with the app's product API and sign-in.
- `src/App.jsx`: the two pages (`/` and `/team`, chosen by pathname, no router), the header switch, and the editor as an overlay.
- `src/Toolkit.jsx`: the reseller page (saved designs, then sections by tag).
- `src/Team.jsx`: the team page.
- `src/EditorPage.jsx`: mounts the editor, fills fields, answers `assetPicker`, shows save and sign-in status.
- `src/CataloguePanel.jsx`: the product panel beside the editor.
- `scripts/templates.mjs`: the templates as documents. `key` makes a layer a field; `lock` makes it "Lock for users".
- `scripts/import-templates.mjs`: creates or updates those templates (Test keys only).
- `scripts/make-products.mjs`: draws the product pictures in `public/products/`.
- `test/server.test.mjs`: the routes with Muzekit stubbed.

## Field keys the page fills

`product_image`, `product_name`, `product_code`, `your_logo`, `contact`, and `price_1` to `price_4` on the brochure's second page (`page2@price_1`). A template without a key ignores it.

## Docs

- Everything as text: https://muzekit.com/llms-full.txt
- Sessions: https://muzekit.com/docs/sessions
- Editor modes (design, fill, view): https://muzekit.com/docs/editor-modes
- Your team in your app (team sessions): https://muzekit.com/docs/guides/team-in-your-app
- Fill a design from your app: https://muzekit.com/docs/guides/fill-from-your-app
- Media library and storage (assetPicker): https://muzekit.com/docs/guides/media-library-and-storage
- Team roles: https://muzekit.com/docs/team
- Templates: https://muzekit.com/docs/templates
- SDK reference: https://muzekit.com/docs/sdk-reference
- API reference: https://muzekit.com/docs/api-reference
- With the Muzekit MCP server connected (https://muzekit.com/docs/mcp), `get_setup_guide` gives the session and mount code for the app's stack, and `get_setup_status` confirms the editor opened.
