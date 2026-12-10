// Dummy data for the starter: an invented supplier (Acme Workwear), its
// product range and one signed-in reseller. In your app, catalog() is your
// product API and RESELLER is the customer from your own sign-in.
import { ASSETS } from "./config.mjs";

export const COLOURS = {
  BK: { name: "Black", hex: "#1b1d22" },
  NY: { name: "Navy", hex: "#1b2a4a" },
  RD: { name: "Red", hex: "#c8102e" },
  RY: { name: "Royal", hex: "#1f4fb4" },
  WH: { name: "White", hex: "#ffffff" },
  BG: { name: "Bottle Green", hex: "#0f4d2e" },
};

const ALL = ["BK", "NY", "RD", "RY", "WH", "BG"];

// type and variant pick the drawing (scripts/make-products.mjs).
export const PRODUCTS = [
  { code: "AW101", name: "Classic Poloshirt", category: "Polos", spec: "50% polyester, 50% cotton", from: 4.25, colours: ALL, type: "polo" },
  { code: "AW102", name: "Heavyweight Poloshirt", category: "Polos", spec: "220 GSM, 50% cotton", from: 5.6, colours: ALL, type: "polo", variant: "tipped" },
  { code: "AW106", name: "Long Sleeve Poloshirt", category: "Polos", spec: "50% polyester, 50% cotton", from: 6.4, colours: ALL, type: "polo", variant: "long" },
  { code: "AW301", name: "Classic T-shirt", category: "T-shirts", spec: "100% cotton, XS to 6XL", from: 2.95, colours: ALL, type: "tee" },
  { code: "AW302", name: "Heavyweight T-shirt", category: "T-shirts", spec: "200 GSM, 100% cotton", from: 3.75, colours: ALL, type: "tee", variant: "pocket" },
  { code: "AW314", name: "Long Sleeve T-shirt", category: "T-shirts", spec: "180 GSM, ring spun cotton", from: 4.9, colours: ["BK", "WH", "NY"], type: "tee", variant: "long" },
  { code: "AW203", name: "Classic Sweatshirt", category: "Sweatshirts", spec: "280 GSM, brushed fleece", from: 7.8, colours: ALL, type: "sweat" },
  { code: "AW502", name: "Hooded Sweatshirt", category: "Hoodies", spec: "300 GSM, kangaroo pocket", from: 9.5, colours: ALL, type: "hoodie" },
  { code: "AW510", name: "Zip Hooded Sweatshirt", category: "Hoodies", spec: "300 GSM, full zip", from: 11.2, colours: ["BK", "NY", "RY"], type: "hoodie", variant: "zip" },
  { code: "AW620", name: "Premium Outdoor Jacket", category: "Jackets", spec: "Waterproof, 100% polyester", from: 18.5, colours: ["BK", "NY"], type: "jacket" },
  { code: "AW621", name: "Softshell Jacket", category: "Jackets", spec: "3-layer softshell", from: 21.0, colours: ["BK", "NY", "RD"], type: "jacket" },
  { code: "AW640", name: "Padded Body Warmer", category: "Jackets", spec: "Quilted, 100% polyester", from: 12.75, colours: ["BK", "NY"], type: "jacket", variant: "vest" },
];

// Product pictures must be public https addresses: Muzekit fetches them when
// it makes previews and downloads.
export const productImage = (code, colour) => `${ASSETS}/products/${code}-${colour}.svg`;

export function catalog() {
  const categories = [];
  for (const p of PRODUCTS) {
    let cat = categories.find((c) => c.name === p.category);
    if (!cat) categories.push((cat = { name: p.category, products: [] }));
    cat.products.push({
      code: p.code,
      name: p.name,
      spec: p.spec,
      from: p.from,
      colours: p.colours.map((c) => ({ code: c, ...COLOURS[c], image: productImage(p.code, c) })),
    });
  }
  return { categories };
}

// The signed-in reseller. Replace with the customer from your own sign-in.
export const RESELLER = {
  id: "reseller-1042",
  name: "Harbour Stitch Co.",
  email: "sales@harbourstitch.example",
  contact: "harbourstitch.example\n01632 960 412",
  logoUrl: `${ASSETS}/reseller-logo.svg`,
};
