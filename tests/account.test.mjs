import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { URI } from "otpauth";
import { once } from "node:events";
import Stripe from "stripe";
const base = "http://127.0.0.1:4330";
const server = async (t, env = {}) => {
  let p = spawn(process.execPath, ["server.mjs"], {
    env: {
      ...process.env,
      PORT: "4330",
      BASE_URL: base,
      DB: ":memory:",
      STRIPE_TEST_KEY: "",
      ...env,
    },
  });
  p.stderr.pipe(process.stderr);
  t.after(async () => {
    if (p.exitCode === null) {
      p.kill();
      await once(p, "exit");
    }
  });
  await once(p.stdout, "data");
};
function client(email) {
  let cookie = "";
  const send = async (path, data, status = 200) => {
    const r = await fetch(base + "/api/" + path, {
      method: data ? "POST" : "GET",
      headers: { cookie, "content-type": "application/json", "x-vyron": email },
      body: data ? JSON.stringify(data) : undefined,
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    let j = await r.json();
    assert.equal(
      r.status,
      status,
      path + " " + JSON.stringify(j).slice(0, 100),
    );
    return j;
  };
  return send;
}
let password = "test-vyron-verylocal";
test("Dos dispositivos, conflicto de edición, permisos, asignar rutina, revocar sesión y 2FA", async (t) => {
  await server(t);
  let email = "test@example.test",
    a = client(email),
    other = client(email),
    b = client("coach@example.test");
  let r = await a("register", { email, password, name: "Ana" });
  await other("login", { email, password });
  await b("register", { email: "coach@example.test", password, name: "Coach" });
  await b("admin", null, 403);
  await b("coach", { a: "invite" }, 400);
  let updated = await a("state", {
    ...r.state,
    data: { ...r.state.data, name: "Eva", plan: "Coach Premium" },
  });
  assert.equal(updated.data.plan, "Free");
  assert.equal((await other("state")).data.name, "Eva");
  assert((await other("state", r.state)).conflict);
  await b("plan", { plan: "Coach Plus" });
  let { code } = await b("coach", { a: "invite" });
  await a("coach", { a: "join", code });
  let clients = (await b("coach")).clients;
  assert.equal(clients[0].name, "Eva");
  await b("coach", {
    a: "assign",
    client: clients[0].id,
    routine: (await b("state")).data.routines[0].id,
  });
  assert.equal((await a("state")).data.routines.length, 4);
  await a("coach", { a: "unlink" });
  await b("coach", { a: "assign", client: clients[0].id }, 403);
  await a("coach", { a: "join", code }, 400);
  const token = URI.parse((await a("two", {})).url).generate();
  await a("verify2", { token, password });
  await a("revoke", {});
  await other("state", null, 401);
  await other("login", { email, password }, 400);
  await other("login", { email, password, token });
  await other("recover", { email, password, code: r.code });
  await other("recover", { email, password, code: r.code }, 400);
  await other("delete", { password });
  await other("state", null, 401);
});
test("Stripe de prueba rechaza una firma incorrecta y admite un evento firmado repetido", async (t) => {
  const secret = "whsec_prueba";
  await server(t, {
    STRIPE_TEST_KEY: "sk_test_prueba",
    STRIPE_TEST_ENDPOINT_SECRET: secret,
  });
  let stripe = new Stripe("sk_test_prueba");
  let payload = JSON.stringify({
    id: "evt_123",
    livemode: false,
    type: "customer.subscription.updated",
    data: { object: { customer: "no-vinculado" } },
  });
  let signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  for (let v of ["bad", signature, signature]) {
    let r = await fetch(base + "/api/stripe-hook", {
      method: "POST",
      headers: { "stripe-signature": v },
      body: payload,
    });
    assert.equal(r.status, v === "bad" ? 400 : 200);
  }
});
