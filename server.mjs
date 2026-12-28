// Servidor privado de desarrollo. Nunca admite claves de cobro reales.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { TOTP, Secret } from "otpauth";
import Stripe from "stripe";
import { fresh, sum, validData } from "./generated/data.mjs";
const env = process.env,
  port = Number(env.PORT || 4318),
  host = env.HOST || "127.0.0.1",
  base = env.BASE_URL || "http://localhost:" + port;
const key = env.STRIPE_TEST_KEY;
if (key && (!key.startsWith("sk_test_") || !env.STRIPE_TEST_ENDPOINT_SECRET))
  throw Error("Solo claves de prueba y secreto de webhook");
const stripe = key ? new Stripe(key) : null;
const prices = {
  Plus: [399, 3499],
  Premium: [499, 3999],
  "Coach Plus": [1499, 14999],
  "Coach Premium": [1999, 18999],
};
const db = new DatabaseSync(env.DB || "vyron-test.sqlite");
db.exec(`PRAGMA foreign_keys=ON;PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE,salt TEXT,pw TEXT,recovery TEXT,plan TEXT,data TEXT,v INTEGER,otp TEXT,pending TEXT,customer TEXT UNIQUE,sub TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid TEXT REFERENCES users ON DELETE CASCADE,expires INTEGER,agent TEXT);
CREATE TABLE IF NOT EXISTS links(client TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,coach TEXT REFERENCES users ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS invites(code TEXT PRIMARY KEY,coach TEXT REFERENCES users ON DELETE CASCADE,expires INTEGER);
CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY);
`);
const run = (q, ...p) => db.prepare(q).run(...p),
  one = (q, ...p) => db.prepare(q).get(...p),
  all = (q, ...p) => db.prepare(q).all(...p);
const uid = () => randomBytes(24).toString("hex"),
  hash = (s) => createHash("sha256").update(s).digest("hex");
const pw = async (p, s) =>
  Buffer.from(await promisify(scrypt)(p, s, 64)).toString("hex");
const assert = (ok, msg = "Acción no disponible", status = 400) => {
  if (!ok) throw Object.assign(Error(msg), { status });
};
const otp = (email, secret) =>
  new TOTP({
    issuer: "VYRON",
    label: email,
    secret: Secret.fromBase32(secret),
  });
function state(u) {
  return { version: u.v, data: { ...JSON.parse(u.data), plan: u.plan } };
}
function freshCode() {
  let code = uid().slice(0, 32);
  return { code, recovery: hash(code) };
}
function changePlan(id, plan) {
  run("UPDATE users SET plan=?,v=v+1 WHERE id=? AND plan<>?", plan, id, plan);
}
function coachLimit(u) {
  return u?.plan === "Coach Premium" ? 30 : u?.plan === "Coach Plus" ? 10 : 0;
}
function allowed(u) {
  return all(
    "SELECT client FROM links WHERE coach=? ORDER BY rowid LIMIT ?",
    u.id,
    coachLimit(u),
  ).map((r) => r.client);
}
function dashboard(u) {
  let parent = one(
    "SELECT users.* FROM links JOIN users ON coach=users.id WHERE client=?",
    u.id,
  );
  return {
    parent: parent ? state(parent).data.name : null,
    clients: allowed(u).map((id) => {
      let s = state(one("SELECT * FROM users WHERE id=?", id)).data;
      return {
        id,
        name: s.name,
        count: s.history.length,
        volume: sum(s.history),
        recent: s.history
          .slice(0, 5)
          .map(({ name, start, items }) => ({ name, start, items })),
      };
    }),
  };
}
const rate = new Map();
setInterval(() => rate.clear(), 60000).unref();
async function handle(req, res, path) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    assert(total <= 6e6, "Límite de 6 MB", 413);
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks);
  if (path === "stripe-hook") {
    assert(stripe && req.method === "POST");
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        raw,
        req.headers["stripe-signature"],
        env.STRIPE_TEST_ENDPOINT_SECRET,
      );
    } catch {
      assert(false, "Firma no válida");
    }
    assert(!event.livemode);
    if (one("SELECT id FROM events WHERE id=?", event.id)) return {};
    let obj = event.data.object,
      who = one("SELECT * FROM users WHERE customer=?", String(obj.customer));
    if (
      who &&
      [
        "invoice.paid",
        "invoice.payment_failed",
        "customer.subscription.updated",
        "customer.subscription.deleted",
        "checkout.session.completed",
      ].includes(event.type)
    ) {
      let sid =
        obj.object === "subscription"
          ? obj.id
          : obj.subscription || obj.parent?.subscription_details?.subscription;
      if (sid) {
        let sub = await stripe.subscriptions.retrieve(sid);
        assert(sub.customer === who.customer && !sub.livemode);
        let plan = sub.metadata.vyron;
        if (
          ["active", "trialing"].includes(sub.status) &&
          Object.hasOwn(prices, plan)
        ) {
          run("UPDATE users SET sub=? WHERE id=?", sid, who.id);
          changePlan(who.id, plan);
        } else if (sid === who.sub) {
          changePlan(who.id, "Free");
          if (["canceled", "incomplete_expired"].includes(sub.status))
            run("UPDATE users SET sub=NULL WHERE id=?", who.id);
        }
      }
    }
    run("INSERT OR IGNORE INTO events VALUES(?)", event.id);
    return {};
  }
  const write = req.method === "POST";
  assert(write || req.method === "GET");
  if (write) {
    assert(
      req.headers["content-type"] === "application/json" &&
        (!req.headers.origin ||
          req.headers.origin === base ||
          req.headers.origin === "http://127.0.0.1:" + port),
      "Origen no permitido",
      403,
    );
  }
  let b = write ? JSON.parse(raw.toString()) : {};
  let token = hash(
    (req.headers.cookie || "").match(/(?:^|; )vyron=([a-f0-9]+)/)?.[1] || "",
  );
  let u = one(
    "SELECT users.* FROM users JOIN sessions ON uid=id WHERE token=? AND expires>?",
    token,
    Date.now(),
  );
  function begin(user, code) {
    let t = uid();
    run(
      "INSERT INTO sessions VALUES(?,?,?,?)",
      hash(t),
      user.id,
      Date.now() + 2592000000,
      (req.headers["user-agent"] || "").slice(0, 150),
    );
    res.setHeader(
      "Set-Cookie",
      "vyron=" +
        t +
        "; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000" +
        (base.startsWith("https:") ? "; Secure" : ""),
    );
    return { login: user.email, state: state(user), code };
  }
  if (["register", "login", "recover", "delete", "verify2"].includes(path)) {
    let ip = req.socket.remoteAddress;
    rate.set(ip, (rate.get(ip) || 0) + 1);
    assert(rate.get(ip) < 35, "Espera un minuto", 429);
    assert(
      write &&
        typeof b.password === "string" &&
        b.password.length >= 10 &&
        b.password.length <= 200,
      "Contraseña no válida",
    );
    if (["register", "login", "recover"].includes(path)) {
      let email = String(b.email).trim().toLowerCase();
      assert(
        /^\S+@\S+\.\S+$/.test(email) && email.length <= 180,
        "Correo no válido",
      );
      let user = one("SELECT * FROM users WHERE email=?", email);
      if (path === "register") {
        assert(!user, "Correo ya registrado");
        let salt = uid(),
          p = await pw(b.password, salt),
          { code, recovery } = freshCode();
        run(
          "INSERT INTO users(id,email,salt,pw,recovery,plan,data,v) VALUES(?,?,?,?,?,'Free',?,1)",
          uid(),
          email,
          salt,
          p,
          recovery,
          JSON.stringify(
            fresh(
              String(b.name || "Atleta")
                .trim()
                .slice(0, 32),
            ),
          ),
        );
        return begin(one("SELECT * FROM users WHERE email=?", email), code);
      }
      if (path === "recover") {
        assert(
          user && hash(String(b.code)) === user.recovery,
          "Clave incorrecta",
        );
        let salt = uid(),
          p = await pw(b.password, salt),
          { code, recovery } = freshCode();
        assert(
          run(
            "UPDATE users SET salt=?,pw=?,recovery=?,otp=NULL,pending=NULL WHERE id=? AND recovery=?",
            salt,
            p,
            recovery,
            user.id,
            user.recovery,
          ).changes,
        );
        run("DELETE FROM sessions WHERE uid=?", user.id);
        return begin(user, code);
      }
      assert(
        user &&
          timingSafeEqual(
            Buffer.from(await pw(b.password, user.salt)),
            Buffer.from(user.pw),
          ),
        "Credenciales incorrectas",
        401,
      );
      if (user.otp)
        assert(
          otp(email, user.otp).validate({
            token: String(b.token),
            window: 1,
          }) !== null,
          "Código 2FA incorrecto",
        );
      return begin(user);
    }
    assert(
      u && (await pw(b.password, u.salt)) === u.pw,
      "Contraseña incorrecta",
    );
    if (path === "delete") {
      assert(!u.sub, "Cancela primero la suscripción de prueba");
      run("DELETE FROM users WHERE id=?", u.id);
      return {};
    }
    assert(
      (u.otp || u.pending) &&
        otp(u.email, u.otp || u.pending).validate({
          token: String(b.token),
          window: 1,
        }) !== null,
      "Código no válido",
    );
    run(
      "UPDATE users SET otp=?,pending=NULL WHERE id=?",
      u.otp ? null : u.pending,
      u.id,
    );
    return {};
  }
  const admin = !!u && u.id === env.ADMIN_USER_ID;
  if (path === "me")
    return { admin, billing: !!stripe, email: u?.email, id: u?.id };
  assert(u, "Inicia sesión", 401);
  if (req.headers["x-vyron"])
    assert(
      decodeURIComponent(req.headers["x-vyron"]) === u.email,
      "Sesión cambiada",
      401,
    );
  if (path === "state") {
    if (write) {
      assert(
        validData(b.data) &&
          typeof b.data.name === "string" &&
          Array.isArray(b.data.history) &&
          Array.isArray(b.data.custom) &&
          Array.isArray(b.data.routines) &&
          b.data.routines.every(
            (r) => typeof r.name === "string" && Array.isArray(r.items),
          ),
        "Perfil no válido",
      );
      if (
        !run(
          "UPDATE users SET data=?,v=v+1 WHERE id=? AND v=?",
          JSON.stringify({ ...b.data, plan: u.plan }),
          u.id,
          b.version,
        ).changes
      )
        return { conflict: true };
      u = one("SELECT * FROM users WHERE id=?", u.id);
    }
    return state(u);
  }
  if (path === "sessions")
    return {
      list: all(
        "SELECT agent,token=? AS current FROM sessions WHERE uid=? AND expires>?",
        token,
        u.id,
        Date.now(),
      ),
    };
  if (path === "admin") {
    assert(admin, "Solo administración", 403);
    return Object.fromEntries([
      ["Cuentas de prueba", one("select count(*) n from users").n],
      [
        "Sesiones web vigentes",
        one("select count(*) n from sessions where expires>?", Date.now()).n,
      ],
      ...all("select plan,count(*) n from users group by plan").map((r) => [
        r.plan,
        r.n,
      ]),
    ]);
  }
  if (path === "coach" && !write) return dashboard(u);
  assert(write);
  if (path === "logout") {
    run("DELETE FROM sessions WHERE token=?", token);
    return {};
  }
  if (path === "revoke") {
    run("DELETE FROM sessions WHERE uid=? AND token<>?", u.id, token);
    return {};
  }
  if (path === "two") {
    if (u.otp) return {};
    let secret = new Secret().base32;
    run("UPDATE users SET pending=? WHERE id=?", secret, u.id);
    return { url: otp(u.email, secret).toString() };
  }
  if (path === "coach") {
    if (b.a === "unlink") run("DELETE FROM links WHERE client=?", u.id);
    if (b.a === "join") {
      let coach = one(
        "SELECT users.* FROM users JOIN invites ON coach=id WHERE code=? AND expires>?",
        hash(String(b.code).trim()),
        Date.now(),
      );
      assert(
        coach &&
          coach.id !== u.id &&
          !one("SELECT coach FROM links WHERE client=?", u.id),
        "Invitación no válida",
      );
      assert(allowed(coach).length < coachLimit(coach), "Límite de clientes");
      run("INSERT INTO links VALUES(?,?)", u.id, coach.id);
      run("DELETE FROM invites WHERE code=?", hash(String(b.code).trim()));
    }
    if (b.a === "invite") {
      assert(allowed(u).length < coachLimit(u), "Plan sin plazas");
      let code = uid().slice(0, 18);
      run(
        "INSERT INTO invites VALUES(?,?,?)",
        hash(code),
        u.id,
        Date.now() + 86400000,
      );
      return { ...dashboard(u), code };
    }
    if (b.a === "remove")
      run("DELETE FROM links WHERE coach=? AND client=?", u.id, b.client);
    if (b.a === "assign") {
      assert(allowed(u).includes(b.client), "Sin permiso", 403);
      let client = one("SELECT * FROM users WHERE id=?", b.client),
        data = state(client).data;
      let r = state(u).data.routines.find((r) => r.id === b.routine);
      assert(r);
      data.routines.unshift({ ...r, id: uid(), name: "Coach · " + r.name });
      run(
        "UPDATE users SET data=?,v=v+1 WHERE id=?",
        JSON.stringify(data),
        client.id,
      );
    }
    return dashboard(u);
  }
  if (path === "plan") {
    assert(Object.hasOwn(prices, b.plan) || b.plan === "Free");
    if (!stripe) {
      changePlan(u.id, b.plan);
      return {};
    }
    if (!u.sub && b.plan !== "Free") {
      let customer = u.customer;
      if (!customer) {
        customer = (
          await stripe.customers.create(
            { email: u.email },
            { idempotencyKey: "customer-" + u.id },
          )
        ).id;
        run("UPDATE users SET customer=? WHERE id=?", customer, u.id);
      }
      const s = await stripe.checkout.sessions.create({
        customer,
        mode: "subscription",
        line_items: [
          {
            price_data: {
              currency: "eur",
              unit_amount: prices[b.plan][+!!b.annual],
              recurring: { interval: b.annual ? "year" : "month" },
              product_data: { name: "VYRON " + b.plan },
            },
            quantity: 1,
          },
        ],
        subscription_data: { metadata: { vyron: b.plan } },
        success_url: base + "/",
        cancel_url: base + "/",
      });
      return { url: s.url };
    }
  }
  if (["portal", "plan"].includes(path) && stripe && u.customer)
    return {
      url: (
        await stripe.billingPortal.sessions.create({
          customer: u.customer,
          return_url: base + "/",
        })
      ).url,
    };
  assert(false, "Ruta desconocida", 404);
}
const files = [
  "index.html",
  "app.webmanifest",
  "192.png",
  "512.png",
  "sw.js",
  "VYRON.html",
  "VYRON-0.3-Windows.exe",
  "VYRON-0.3-Android.apk",
];
const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Cache-Control", "no-store");
  try {
    let path = req.url.split("?")[0].slice(1) || "index.html";
    if (path.startsWith("api/")) {
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(await handle(req, res, path.slice(4))));
    }
    assert(files.includes(path), "No encontrado", 404);
    let file = await readFile("dist/" + path);
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html; charset=utf-8",
        ".webmanifest": "application/manifest+json",
        ".js": "application/javascript",
        ".png": "image/png",
        ".apk": "application/vnd.android.package-archive",
      }[extname(path)] || "application/octet-stream",
    );
    if (/\.(exe|apk)$/.test(path))
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="' + path + '"',
      );
    res.end(file);
  } catch (e) {
    res.statusCode = e.status || 500;
    res.end(
      JSON.stringify({
        error: e.status ? e.message : "No se pudo completar la operación",
      }),
    );
  }
});
server.listen(port, host, () => console.log("VYRON · pruebas · " + base));
