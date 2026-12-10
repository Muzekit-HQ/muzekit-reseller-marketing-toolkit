// Where things live. The defaults are production Muzekit and this repo's own
// public folder on GitHub; override them in the env file when you need to.
try {
  process.loadEnvFile(new URL("../.env", import.meta.url));
} catch {
  // No env file yet: the routes answer with a clear message.
}

export const KEY = process.env.MUZEKIT_SECRET_KEY;
export const API = process.env.MUZEKIT_API_URL ?? "https://api.muzekit.com/v1";
export const SDK = process.env.MUZEKIT_SDK_URL ?? "https://editor.muzekit.com/sdk/v1.js";
// Product pictures and logos (the files in public/). Muzekit's servers fetch
// them for previews and downloads, so this must be a public https address.
export const ASSETS = (process.env.ASSET_BASE_URL ?? "https://raw.githubusercontent.com/Muzekit-HQ/muzekit-reseller-marketing-toolkit/main/public").replace(/\/$/, "");
// Templates the toolkit page lists carry this tag.
export const TAG = "toolkit";
export const PORT = Number(process.env.PORT ?? 8787);
// Stands in for your staff sign-in on the team page: the email of a member of
// your Muzekit team. Set, the editor only asks them for the code; empty, it
// asks for the email first.
export const TEAM_EMAIL = process.env.TEAM_EMAIL?.trim() || null;
