import { handle } from "./app/api/service.js";
let initialized;
async function ensureSchema(db) {
  if (!initialized) {
    initialized = db
      .prepare(
        "CREATE TABLE IF NOT EXISTS records (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
      )
      .run()
      .catch((error) => {
        initialized = undefined;
        throw error;
      });
  }
  await initialized;
}
export default {
  async fetch(req, env) {
    if (new URL(req.url).pathname != "/api" || req.method !== "POST")
      return new Response("Not found", { status: 404 });
    if (
      req.headers.get("x-school") !== "svups" ||
      req.headers.get("origin") !== new URL(req.url).origin
    )
      return new Response(null, { status: 403 });
    if (Number(req.headers.get("content-length")) > 2097152)
      return new Response(null, { status: 413 });
    await ensureSchema(env.DB);
    // The first administrator must know a secret configured outside Git.
    if (
      env.FIRST_ADMIN_PASSWORD?.length >= 16 &&
      env.FIRST_ADMIN_PASSWORD.length <= 100
    ) {
      const b = await req
        .clone()
        .json()
        .catch(() => null);
      if (
        b?.action === "login" &&
        b.role === "Admin" &&
        b.id === "admin" &&
        b.password === env.FIRST_ADMIN_PASSWORD &&
        !(await env.DB.prepare(
          "SELECT k FROM records WHERE k='u:admin'",
        ).first())
      ) {
        return handle(
          new Request(req.url, {
            method: "POST",
            headers: req.headers,
            body: JSON.stringify({ ...b, action: "setup" }),
          }),
          env.DB,
          true,
        );
      }
    }
    return handle(req, env.DB, false, env.AI);
  },
};
