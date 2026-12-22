// Used by backend/tests/test_js_parity.py: reads [{body, weather}, ...] on
// stdin and prints what the phone would answer for each farm.
import { createRequire } from "node:module";
const M = createRequire(import.meta.url)("../frontend/model.js");
let text = "";
for await (const chunk of process.stdin) text += chunk;
process.stdout.write(JSON.stringify(JSON.parse(text).map((c) => M.analyzeFarm(c.body, c.weather))));
