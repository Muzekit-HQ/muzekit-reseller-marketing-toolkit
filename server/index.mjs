// Starts the toolkit's API (server/app.mjs). It listens on this computer only
// (127.0.0.1), because the demo's team routes have no sign-in of their own.
// Set HOST (for example 0.0.0.0) only once /team and /api/team/* sit behind
// your staff sign-in.
import { app, API, KEY } from "./app.mjs";
import { PORT } from "./config.mjs";

const HOST = process.env.HOST ?? "127.0.0.1";

app.listen(PORT, HOST, () => console.log(`Toolkit API on http://${HOST}:${PORT} (key ${KEY ? "loaded" : "MISSING"}, Muzekit at ${API})`));
