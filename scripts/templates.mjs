// The starter's five Muzekit templates as documents. Layers with a `key` are
// parameters (the page fills them with setParameters, a render with
// modifications); layers with `lock` are "Lock for users": resellers can't
// select, move or change them.
import { ASSETS } from "../server/config.mjs";
import { productImage as IMG } from "../server/catalog.mjs";

const NAVY = "#111827";
const FONT = "Poppins";
// The placeholder a reseller's own logo replaces.
const LOGO = `${ASSETS}/your-logo.svg`;

let z = 0;
const base = (id, x, y, w, h, o) => ({
  id,
  zIndex: ++z,
  position: { x, y },
  rotation: 0,
  dimensions: { width: w, height: h },
  aspectRatioLocked: false,
  ...(o.lock && { authorLocked: true }),
  // Without a key the layer is not a field: said outright, since images
  // become fields by default.
  ...(o.key ? { parameterId: o.key, parameterizable: true } : { parameterizable: false }),
});

const text = (id, content, x, y, w, h, o = {}) => ({
  ...base(id, x, y, w, h, o),
  type: "text",
  content,
  ...(o.key && { parameterType: "text" }),
  style: {
    color: o.color ?? "#FFFFFF",
    fontSize: `${o.size ?? 32}px`,
    fontFamily: FONT,
    fontWeight: String(o.weight ?? 400),
    fontStyle: "normal",
    textAlign: o.align ?? "left",
    verticalAlign: o.valign ?? "flex-start",
    lineHeight: o.lh ?? 1.2,
    letterSpacing: `${o.ls ?? 0}px`,
    textDecoration: "none",
  },
});

const image = (id, src, x, y, w, h, o = {}) => ({
  ...base(id, x, y, w, h, o),
  type: "image",
  content: src,
  ...(o.key && { parameterType: "image" }),
  style: { objectFit: "contain", borderRadius: `${o.radius ?? 0}px`, ...(o.border && { borderWidth: "2px", borderColor: o.border }) },
});

const shape = (id, kind, fill, x, y, w, h, o = {}) => ({
  ...base(id, x, y, w, h, o),
  type: "shape",
  shapeType: kind,
  ...(kind === "circle" && { aspectRatioLocked: true }),
  style: {
    fill,
    stroke: o.stroke ?? fill,
    strokeWidth: `${o.strokeWidth ?? 0}px`,
    ...(kind === "rectangle" && { borderRadius: `${o.radius ?? 0}px` }),
    ...(o.opacity != null && { opacity: o.opacity }),
  },
});

const page = (id, name, width, height, backgroundColor, elements) => {
  z = 0;
  return {
    id,
    name,
    audio: null,
    groups: null,
    subtitle: null,
    audioTracks: null,
    size_layouts: null,
    thumbnail_url: null,
    videoDuration: null,
    canvas: { width, height, backgroundColor },
    elements: elements(),
  };
};

const doc = (...pages) => ({ ext: {}, meta: {}, schema: { core: 1 }, pages });

const newIn = doc(
  page("page-1", "Page 1", 1080, 1080, NAVY, () => [
    shape("circle", "circle", "#1D2B4F", -220, -260, 760, 760, { lock: true, opacity: 0.55 }),
    shape("card", "rectangle", "#FFFFFF", 530, 80, 470, 680, { lock: true, radius: 36 }),
    image("product", IMG("AW301", "RD"), 550, 115, 430, 610, { key: "product_image", radius: 24 }),
    text("kicker", "NEW IN", 80, 110, 420, 44, { key: "kicker", color: "#9DB8FF", size: 30, weight: 600, ls: 6 }),
    text("headline", "Ready for your logo.", 80, 170, 430, 280, { key: "headline", size: 84, weight: 700, lh: 1.05, ls: -1 }),
    text("name", "Classic T-shirt", 80, 490, 430, 100, { key: "product_name", size: 40, weight: 600, lh: 1.15 }),
    text("code", "AW301 · Red", 80, 596, 430, 40, { key: "product_code", color: "#B8C7E6", size: 28 }),
    shape("pill", "rectangle", "#FFD23F", 80, 672, 300, 80, { radius: 40 }),
    text("price", "From £2.95", 80, 672, 300, 80, { key: "price", color: NAVY, size: 34, weight: 700, align: "center", valign: "center", lh: 1 }),
    shape("rule", "rectangle", "#2B3650", 80, 838, 920, 2, { lock: true }),
    image("logo", LOGO, 80, 886, 300, 120, { key: "your_logo" }),
    text("contact", "yourwebsite.co.uk\n01234 567 890", 480, 886, 520, 120, { key: "contact", size: 30, weight: 500, align: "right", valign: "center", lh: 1.35 }),
  ]),
);

const christmas = doc(
  page("page-1", "Page 1", 1080, 1350, "#0E3B2E", () => [
    shape("c1", "circle", "#C8102E", 800, -180, 460, 460, { lock: true }),
    shape("c2", "circle", "#F3C969", 720, 250, 70, 70, { lock: true }),
    shape("c3", "circle", "#14503E", -200, 820, 620, 620, { lock: true }),
    text("kicker", "CHRISTMAS 2026", 80, 96, 600, 44, { key: "kicker", color: "#F3C969", size: 30, weight: 600, ls: 6 }),
    text("headline", "Festive workwear, sorted.", 80, 156, 640, 290, { key: "headline", size: 88, weight: 700, lh: 1.05, ls: -1 }),
    shape("card", "rectangle", "#FFFFFF", 80, 490, 480, 640, { lock: true, radius: 36 }),
    image("product", IMG("AW502", "BG"), 105, 512, 430, 596, { key: "product_image", radius: 24 }),
    text("name", "Hooded Sweatshirt", 610, 530, 400, 170, { key: "product_name", size: 46, weight: 600, lh: 1.12 }),
    text("code", "AW502 · Bottle Green", 610, 706, 400, 80, { key: "product_code", color: "#BFD8CC", size: 28, lh: 1.25 }),
    shape("pill", "rectangle", "#C8102E", 610, 806, 330, 88, { radius: 44 }),
    text("price", "From £9.50", 610, 806, 330, 88, { key: "price", size: 36, weight: 700, align: "center", valign: "center", lh: 1 }),
    text("note", "Order by 12 December for delivery before Christmas.", 610, 930, 390, 160, { key: "note", color: "#E6F0EB", size: 27, lh: 1.35 }),
    image("logo", LOGO, 80, 1180, 300, 120, { key: "your_logo" }),
    text("contact", "yourwebsite.co.uk\n01234 567 890", 480, 1180, 520, 120, { key: "contact", size: 30, weight: 500, align: "right", valign: "center", lh: 1.35 }),
  ]),
);

const story = doc(
  page("page-1", "Page 1", 1080, 1920, "#EEF2F8", () => [
    shape("top", "rectangle", NAVY, 0, 0, 1080, 900, { lock: true }),
    text("kicker", "PRODUCT SPOTLIGHT", 90, 270, 900, 46, { key: "kicker", color: "#9DB8FF", size: 32, weight: 600, align: "center", ls: 7 }),
    text("headline", "Made to be branded.", 90, 336, 900, 230, { key: "headline", size: 104, weight: 700, align: "center", lh: 1.04, ls: -1 }),
    shape("card", "rectangle", "#FFFFFF", 210, 620, 660, 800, { lock: true, radius: 44, stroke: "#DCE3EE", strokeWidth: 2 }),
    image("product", IMG("AW101", "RY"), 255, 650, 570, 740, { key: "product_image", radius: 28 }),
    text("name", "Classic Poloshirt", 90, 1450, 900, 64, { key: "product_name", color: NAVY, size: 54, weight: 700, align: "center", lh: 1.1 }),
    text("code", "AW101 · Royal", 90, 1524, 900, 44, { key: "product_code", color: "#4A5B7A", size: 32, weight: 500, align: "center" }),
    image("logo", LOGO, 390, 1610, 300, 120, { key: "your_logo" }),
    text("contact", "yourwebsite.co.uk", 90, 1752, 900, 42, { key: "contact", color: NAVY, size: 30, weight: 500, align: "center" }),
  ]),
);

const banner = doc(
  page("page-1", "Page 1", 1920, 600, NAVY, () => [
    shape("c1", "circle", "#1D2B4F", 1040, -260, 1120, 1120, { lock: true, opacity: 0.6 }),
    image("logo", LOGO, 110, 60, 220, 88, { key: "your_logo" }),
    text("headline", "Workwear your team will actually wear.", 110, 190, 900, 170, { key: "headline", size: 76, weight: 700, lh: 1.06, ls: -1 }),
    text("sub", "Embroidered or printed with your logo. Fast turnaround, no minimum order.", 110, 372, 860, 84, { key: "subline", color: "#B8C7E6", size: 30, lh: 1.3 }),
    shape("pill", "rectangle", "#FFD23F", 110, 476, 300, 72, { radius: 36 }),
    text("cta", "Shop the range", 110, 476, 300, 72, { key: "button", color: NAVY, size: 30, weight: 700, align: "center", valign: "center", lh: 1 }),
    shape("card", "rectangle", "#FFFFFF", 1390, 40, 410, 520, { lock: true, radius: 32 }),
    image("product", IMG("AW620", "NY"), 1415, 55, 360, 490, { key: "product_image", radius: 22 }),
    text("name", "Premium Outdoor Jacket", 1010, 440, 350, 84, { key: "product_name", size: 34, weight: 600, align: "right", lh: 1.15 }),
    text("code", "AW620 · Navy", 1010, 526, 350, 34, { key: "product_code", color: "#B8C7E6", size: 24, align: "right" }),
  ]),
);

const ROWS = [
  ["AW101", "NY", "Classic Poloshirt", "AW101 · 50% polyester, 50% cotton"],
  ["AW301", "RD", "Classic T-shirt", "AW301 · 100% cotton · XS to 6XL"],
  ["AW302", "BK", "Heavyweight T-shirt", "AW302 · 200 GSM, 100% cotton"],
  ["AW620", "NY", "Premium Outdoor Jacket", "AW620 · Waterproof, 100% polyester"],
];

const brochure = doc(
  page("page-1", "Cover", 1240, 1754, "#FFFFFF", () => [
    shape("top", "rectangle", NAVY, 0, 0, 1240, 1060, { lock: true }),
    shape("circle", "circle", "#1D2B4F", 560, -320, 1000, 1000, { lock: true, opacity: 0.6 }),
    image("logo", LOGO, 100, 96, 320, 128, { key: "your_logo" }),
    text("kicker", "COLLECTION 2027", 100, 300, 700, 46, { lock: true, color: "#9DB8FF", size: 32, weight: 600, ls: 7 }),
    text("title", "Workwear & leisurewear, ready for your brand.", 100, 366, 1040, 350, { lock: true, size: 100, weight: 700, lh: 1.05, ls: -2 }),
    shape("card", "rectangle", "#FFFFFF", 660, 800, 480, 640, { lock: true, radius: 40, stroke: "#DCE3EE", strokeWidth: 2 }),
    image("hero", IMG("AW101", "NY"), 685, 822, 430, 596, { lock: true, radius: 28 }),
    text("intro", "Polos, T-shirts, sweatshirts, hoodies and outerwear in up to 20 colours, embroidered or printed to order.", 100, 1130, 500, 240, { lock: true, color: "#33415C", size: 32, lh: 1.4 }),
    shape("rule", "rectangle", "#DCE3EE", 100, 1500, 1040, 2, { lock: true }),
    text("contact", "yourwebsite.co.uk  ·  01234 567 890", 100, 1540, 1040, 44, { key: "contact", color: NAVY, size: 30, weight: 600, lh: 1.3 }),
    text("small", "Prices exclude VAT and decoration. Subject to availability.", 100, 1600, 1040, 36, { lock: true, color: "#6B7A99", size: 24, lh: 1.3 }),
  ]),
  page("page-2", "Price list", 1240, 1754, "#FFFFFF", () => [
    shape("band", "rectangle", NAVY, 0, 0, 1240, 250, { lock: true }),
    text("title", "Price list", 100, 70, 600, 110, { lock: true, size: 76, weight: 700, valign: "center", lh: 1.05, ls: -1 }),
    image("logo", LOGO, 860, 69, 280, 112, { key: "your_logo" }),
    ...ROWS.flatMap(([code, colour, name, desc], i) => {
      const y = 310 + i * 336;
      return [
        image(`img${i + 1}`, IMG(code, colour), 100, y, 195, 260, { lock: true, radius: 16, border: "#DCE3EE" }),
        text(`name${i + 1}`, name, 340, y + 62, 520, 54, { lock: true, color: NAVY, size: 38, weight: 700, lh: 1.15 }),
        text(`desc${i + 1}`, desc, 340, y + 122, 520, 44, { lock: true, color: "#55637F", size: 26, lh: 1.35 }),
        text(`price${i + 1}`, "£0.00", 860, y + 80, 280, 100, { key: `price_${i + 1}`, color: NAVY, size: 56, weight: 700, align: "right", valign: "center", lh: 1 }),
        ...(i < ROWS.length - 1 ? [shape(`rule${i + 1}`, "rectangle", "#DCE3EE", 100, y + 298, 1040, 2, { lock: true })] : []),
      ];
    }),
    text("contact", "yourwebsite.co.uk  ·  01234 567 890", 100, 1650, 1040, 40, { key: "contact", color: NAVY, size: 28, weight: 600, lh: 1.3 }),
  ]),
);

export const TEMPLATES = [
  { external_id: "toolkit-social-new-in", name: "New in (square post)", tags: ["toolkit", "social"], description: "Square post: pick a product, add your logo, price and contact line.", document: newIn },
  { external_id: "toolkit-social-christmas", name: "Christmas offer (portrait post)", tags: ["toolkit", "social"], description: "Seasonal portrait post with an order-by note.", document: christmas },
  { external_id: "toolkit-story-spotlight", name: "Product spotlight (story)", tags: ["toolkit", "social"], description: "Vertical story for one product.", document: story },
  { external_id: "toolkit-web-banner", name: "Website banner", tags: ["toolkit", "banner"], description: "Wide banner for your shop's home page.", document: banner },
  { external_id: "toolkit-brochure", name: "Reseller brochure (A4, 2 pages)", tags: ["toolkit", "brochure"], description: "Your logo, contact line and your own prices. Everything else is locked.", document: brochure },
];
