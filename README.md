# Muzekit Reseller Marketing Toolkit

Give your resellers, dealers or franchisees marketing they can brand themselves. Your team makes the templates and picks which ones resellers get. Resellers fill them in with a product from your range, their own logo and prices, and download them. Your layout stays locked.

**[Try the Muzekit demo](https://muzekit.com/demo?utm_source=github&utm_medium=starter&utm_campaign=muzekit-reseller-marketing-toolkit)**

[![Watch the 90 second walkthrough](.github/images/walkthrough-poster.webp)](https://github.com/Muzekit-HQ/muzekit-reseller-marketing-toolkit/raw/main/.github/media/walkthrough.mp4)

This starter is a small React app (Vite and Express) built around an invented clothing supplier, Acme Workwear, and one signed-in reseller. It has two pages, one for each side, with a switch in the header to move between them: **Clients**, the reseller toolkit at `/`, and **Team**, the supplier's marketing team at `/team`. The [Muzekit](https://muzekit.com) editor opens over either page. Copy it, or copy the parts you need into your own app. Browse [all starters](https://github.com/Muzekit-HQ/muzekit-starters) or read the [docs](https://muzekit.com/docs).

## Your team and your resellers

| | Your marketing team | Your resellers |
|---|---|---|
| Where | `/team` in this app (or the Muzekit dashboard) | `/` in this app |
| Sign-in | Their Muzekit team email and a code, in the editor | Your app's own sign-in |
| Editor | The whole editor on your templates, with their role | `fill` mode: a form beside the locked layout |
| Can | Make and edit templates, lock layers, mark fields, choose which templates are in the toolkit, see what resellers made | Change the fields you marked (texts, the product, the logo), then download |
| Can't | Reviewers only look | Move or restyle anything, add layers, change your template |

### The reseller page (`/`)

![The reseller page: templates by section, ready to customise](.github/images/clients-page.webp)

![A template in fill mode: the form, the reseller's logo and the product range beside the editor](.github/images/fill-editor.webp)

- **Templates on your site:** social posts, website banners and a brochure, listed straight from your Muzekit templates tagged `toolkit`.
- **Your product range beside the editor:** search by code or name, click a colour, and the product's picture, name and code land in the design.
- **Their own logo and contact details:** filled in when a template opens, from the account they are signed in with. The form's **Replace** button asks your page too: the logo from their account, a product from your range.
- **A form, not a canvas:** every template opens in `fill` mode, so resellers type into the fields you marked and the layout can't move.
- **Downloads:** PNG and JPG for social, PDF for print.
- **Saved designs:** the first change saves the reseller's own copy, which shows above the templates next time. Your template never changes.

### The team page (`/team`)

![The team page: every template with its fields, the In toolkit switch, Preview and Edit](.github/images/team-page.webp)

- **What resellers can do:** the rules your server sets on every reseller session, in plain words.
- **New template and Edit, right here:** the editor opens over the page and asks for the person's Muzekit team email and a code. Then it opens with their role: owners, admins and designers make and edit templates, reviewers look. Saves change the template itself.
- **Every template in your editor:** its fields, an **In toolkit** switch (adds or removes the `toolkit` tag) and **Preview as reseller**.
- **What resellers made:** each reseller's designs with the template they came from, opened read-only in `view` mode.

Only people on your Muzekit team (dashboard › **Team**) can sign in, and a team session works on your templates only, never on a reseller's designs. See [your team in your app](https://muzekit.com/docs/guides/team-in-your-app).

## Quick start

You need Node.js 20.12 or newer and a Muzekit editor ([sign up](https://muzekit.com/signup)).

**1. Copy the starter**

```bash
npx degit Muzekit-HQ/muzekit-reseller-marketing-toolkit my-toolkit
cd my-toolkit
npm install
```

**2. Add your Test key**

Copy your Test key (`mk_test_…`) from **API keys** in the dashboard, then:

```bash
cp .env.example .env
# then paste the key after MUZEKIT_SECRET_KEY= in .env
```

**3. Create the templates**

```bash
npm run import-templates
```

This adds five templates tagged `toolkit` to your editor's Test environment. Run it again any time to reset them.

**4. Turn on team sign-in**

In the dashboard, open **Settings** in Test and turn on **Let your team sign in on your site**. The team page's **New template** and **Edit** need it.

**5. Run it**

```bash
npm run dev
```

Open http://localhost:5173. Test keys are free on `localhost` and `127.0.0.1`. `npm test` checks the server routes without a key.

## Let your coding agent do it

Paste this into Claude Code, Cursor or Codex to start from this repo:

```text
Clone https://github.com/Muzekit-HQ/muzekit-reseller-marketing-toolkit into ./my-toolkit, run npm install and read AGENTS.md.
Then ask me to paste my Muzekit Test key into .env myself (never ask me for it in chat).
Run npm run import-templates, then npm run dev, and open http://localhost:5173.
```

Or to build the same thing in the app you already have:

```text
Add a reseller marketing toolkit to this app. Use https://github.com/Muzekit-HQ/muzekit-reseller-marketing-toolkit as the reference
and follow "Add it to an existing app" in its AGENTS.md: a session route on our server with MUZEKIT_SECRET_KEY, a page that lists
our Muzekit templates tagged "toolkit", the editor in fill mode with our product catalogue beside it, and (optional) a team page
where our staff edit templates. Use our own sign-in, product data and styling. Ask me to paste my Test key into our server env
myself, and never put the key in browser code.
```

With the [Muzekit MCP server](https://muzekit.com/docs/mcp) connected, your agent can also create and edit the templates for you.

## How it works

| File | What it does |
|---|---|
| [`server/app.mjs`](server/app.mjs) | Your server's part: the reseller routes (templates, saved designs, editor sessions) and the team routes (all templates with their fields, the toolkit switch, resellers and their designs). [`server/index.mjs`](server/index.mjs) starts it. |
| [`server/catalog.mjs`](server/catalog.mjs) | Dummy data: the product range and the signed-in reseller. Replace with your product API and your sign-in. |
| [`server/config.mjs`](server/config.mjs) | The key and the addresses, read from the env file. |
| [`src/App.jsx`](src/App.jsx) | The two pages, the switch between them, and the editor over them when a design is opened. |
| [`src/Toolkit.jsx`](src/Toolkit.jsx) | The reseller page: their saved designs, then your templates by section. |
| [`src/Team.jsx`](src/Team.jsx) | The team page: what each side can do, every template with its fields, toolkit switch and Edit, and what resellers made. |
| [`src/EditorPage.jsx`](src/EditorPage.jsx) | The editor view: mounts the editor for a reseller, a team member, a team preview or a read-only view, fills in the reseller's logo and contact line, and answers **Replace image** from your page. |
| [`src/CataloguePanel.jsx`](src/CataloguePanel.jsx) | Your product range beside the editor: categories, search and colour swatches. |
| [`scripts/templates.mjs`](scripts/templates.mjs) | The five templates as documents: which layers are fields and which are locked. |
| [`scripts/import-templates.mjs`](scripts/import-templates.mjs) | Creates or updates those templates through the API. |
| [`test/server.test.mjs`](test/server.test.mjs) | `npm test`: the server routes with the Muzekit API stubbed. Needs no key. |

### 1. Templates decide what a reseller can change

A layer with a key is a field your page can fill. A layer marked "Lock for users" can't be selected, moved or edited. You set both in the Muzekit dashboard, or in code as this starter does:

```js
image("product", IMG("AW301", "RD"), 550, 115, 430, 610, { key: "product_image" }),
text("name", "Classic T-shirt", 80, 490, 430, 100, { key: "product_name" }),
shape("card", "rectangle", "#FFFFFF", 530, 80, 470, 680, { lock: true }),
```

See [templates](https://muzekit.com/docs/templates).

### 2. Your server opens the editor for the signed-in reseller

```js
const session = await muzekit("/sessions", {
  method: "POST",
  body: JSON.stringify({
    user: { id: reseller.id, name: reseller.name, email: reseller.email },
    mode: "fill", // a form over the fields you marked; the layout is locked
    template: "toolkit-social-new-in", // or the tpl_ id of a design they saved
    features: { templates: false, stock: false, share: false, developer: false },
    formats: ["png", "jpg", "pdf"],
  }),
});
```

`user.id` is your own id for the reseller. Their designs and uploads follow it. The team page opens the same session as a stand-in user (`team-preview`) to preview a template, and with `mode: "view"` and the reseller's id to look at their design. See [sessions](https://muzekit.com/docs/sessions) and [editor modes](https://muzekit.com/docs/editor-modes).

### 3. Your team edits templates in your app

```js
const session = await muzekit("/sessions", {
  method: "POST",
  body: JSON.stringify({
    team: { email: staff.email }, // or team: true, and the editor asks for it
    template: templateId, // leave out to start a new template
  }),
});
```

The editor sends the member a code by email and opens with their role on your Muzekit team. Who they are and what they may do come from the code and the team, never from your request. The demo sends `team: true`, so the editor asks for the email; set `TEAM_EMAIL` in `.env` to your own team email and it sends `team: { email }` instead, as your app would.

### 4. A click on a product fills the design

```js
await editor.setParameters({
  product_image: colour.image,
  product_name: product.name,
  product_code: `${product.code} · ${colour.name}`,
});
```

The same call puts the reseller's logo and contact line in when a template opens. See [fill a design from your app](https://muzekit.com/docs/guides/fill-from-your-app).

**Replace image** asks your page too, through `assetPicker`. The form's Replace button names the field it is for:

```js
assetPicker: {
  image: async (ask) => (isKey(ask.key, "your_logo") ? pickLogo() : pickProduct()), // { url } or null
},
```

### 5. The team chooses what is in the toolkit

```js
const t = await muzekit(`/templates/${id}`);
const tags = on ? [...new Set([...t.tags, "toolkit"])] : t.tags.filter((x) => x !== "toolkit");
await muzekit(`/templates/${id}`, { method: "PATCH", body: JSON.stringify({ tags }) });
```

The reseller page lists templates by that tag, so a switch on the team page is all it takes. See [templates](https://muzekit.com/docs/api-reference/templates-update).

### 6. Saved designs come back by user

```js
const designs = await muzekit(`/templates?user=${muzekitUserId}&limit=24`);
```

The first save makes the reseller's own copy and leaves your template untouched. Each copy's `source_template` names the template it came from. The team page lists every reseller with `GET /v1/users` and their designs the same way.

## Make it yours

- **Your products:** replace `catalog()` in `server/catalog.mjs` with a call to your product API. Product pictures must be public `https` addresses, because Muzekit fetches them for previews and downloads.
- **Your sign-in:** replace `RESELLER` with the customer from your session, and store the Muzekit user id the session returns on their record instead of in the browser. Put `/team` and the `/api/team/*` routes behind your staff sign-in, and send the staff member's email as `team: { email }`.
- **Your templates:** design them in the Muzekit dashboard, tag them `toolkit` plus `social`, `banner` or `brochure`, and they show on the page. No deploy needed.
- **Your look:** set the editor's colours, fonts, labels and language under **Customize** in the dashboard.

The product pictures in `public/products/` are drawn by `npm run make-products`. They are served from this repo on GitHub by default; set `ASSET_BASE_URL` to your own site or CDN once you deploy.

## Go live

A deployed app needs a **Live key** (`mk_live_…`) and its address (like `https://www.example.com`) under **Live domains** on the dashboard's **Custom Domains** page. Turn on team sign-in under **Settings** in Live too. Set `MUZEKIT_SECRET_KEY` in your host's environment variables, never in the code. Copy your templates from Test to Live in the dashboard.

The demo's API listens on `127.0.0.1` only, because its team routes have no sign-in of their own. Put `/team` and `/api/team/*` behind your staff sign-in before you set `HOST` (for example `0.0.0.0`) to serve it to others.

## More starters

- [React Image Editor](https://github.com/Muzekit-HQ/muzekit-react-image-editor)
- [Next.js Image Editor](https://github.com/Muzekit-HQ/muzekit-nextjs-image-editor)
- [JavaScript Image Editor](https://github.com/Muzekit-HQ/muzekit-javascript-image-editor)
- [Every Muzekit starter](https://github.com/Muzekit-HQ/muzekit-starters)
