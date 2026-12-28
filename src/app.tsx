import React, { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Calculator,
  LayoutDashboard,
  Dumbbell,
  BookOpen,
  CalendarDays,
  History,
  ChartNoAxesCombined,
  UsersRound,
  Settings,
  Download,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowUpRight,
  ArrowRight,
  Plus,
  X,
  Check,
  Timer,
  Clock3,
  Play,
  Pause,
  Flame,
  Zap,
  Cloud,
  Crown,
  User,
  LogIn,
  Search,
  Trash2,
  Pencil,
  Copy,
  ArrowUp,
  ArrowDown,
  Minus,
  RotateCcw,
  Monitor,
  Smartphone,
  Globe,
  Ellipsis,
  Activity,
  TrendingUp,
  Weight,
  Target,
  Layers,
  Lock,
  FileDown,
  ShieldCheck,
  Sun,
  Moon,
  RefreshCw,
  Printer,
  Folder,
  Save,
  BicepsFlexed,
  Trophy,
  CloudOff,
  Link,
  Eye,
  Menu,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  validData,
  catalog,
  photos,
  groups,
  fmt,
  id,
  ago,
  day,
  week,
  weekday,
  nice,
  clock,
  row,
  vol,
  sum,
  exercise,
  fresh,
  sample,
  type State,
  type Session,
  type Routine,
} from "./data";
import hero from "./photos/hero.jpg";
import { cue, readySound, SoundSettings } from "./sound";
import { useInstalled } from "./platform";
import { Insights } from "./insights";
import "./style.css";
import "./motion.css";
import {
  Tools,
  SideMonth,
  Planner,
  Lineup,
  Logbook,
  MuscleShare,
  PlateCalculator,
} from "./dashboard";
import "./dashboard.css";
const url =
  location.protocol.startsWith("http") &&
  location.hostname !== "appassets.androidplatform.net";
let install: any;
if (!NATIVE_BUILD)
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    install = e;
  });
if (url && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
const pages = [
  "Inicio",
  "Rutinas",
  "Ejercicios",
  "Historial",
  "Progreso",
  "Entrenador",
  "Ajustes",
  NATIVE_BUILD ? "" : "Descargas",
  "Entrenar",
  "Planes",
  "Administración",
];
const icons = [
  LayoutDashboard,
  Dumbbell,
  BookOpen,
  History,
  ChartNoAxesCombined,
  UsersRound,
  Settings,
  Download,
  Play,
  Crown,
  ShieldCheck,
];
const key = "vyron3-";
function retrieve(who) {
  try {
    return JSON.parse(localStorage.getItem(key + who) || "null");
  } catch {
    return null;
  }
}
const account = retrieve("login") || "guest";
const initial = retrieve(account) || { data: sample(), version: 0 };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const duration = (min) =>
  min >= 60 ? Math.floor(min / 60) + " h " + (min % 60) + " min" : min + " min";
const dateLong = () =>
  nice(Date.now(), { weekday: "long", day: "numeric", month: "long" });
function download(text, name) {
  if ((window as any).VyronLocal)
    return (window as any).VyronLocal.saveJson(text);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function notifyExpired() {
  if (account !== "guest") {
    localStorage.removeItem(key + "login");
    location.reload();
  }
}
async function api(path: string, body?: any) {
  if (!url)
    throw Error(
      "Abre la versión web con el servidor de VYRON para acceder a las cuentas.",
    );
  let r = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "x-vyron": encodeURIComponent(account),
    },
    body: JSON.stringify(body),
  });
  let j = await r
    .json()
    .catch(() => ({ error: "Se necesita el servidor VYRON." }));
  if (r.status === 401 && path === "state") {
    notifyExpired();
  }
  if (!r.ok || j.error)
    throw Error(j.error || "No se pudo completar la acción");
  return j;
}
function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 42 32" width="38">
        <path fill="currentColor" d="M0 1H11L21 19 16 30Z" />
        <path fill="var(--vio)" d="M30 1h12L25 31H14z" />
      </svg>
      VYRON <span className="build-tag">0.3</span>
    </div>
  );
}
function Photo({ pic }) {
  return (
    <div className="pic">
      <img alt="" src={photos[pic]} />
    </div>
  );
}
function Chart({ history }) {
  const [range, set] = use(8),
    [tip, T] = use(-1);
  const values = Array.from({ length: range }, (_, i) => {
    let n = range - 1 - i;
    return sum(
      history.filter(
        (s) => day(s.start) >= week(n) && day(s.start) < week(n - 1),
      ),
    );
  });
  const high = Math.max(1000, Math.ceil(Math.max(...values) / 4000) * 4000);
  const x = (i) => (i * 600) / (range - 1),
    y = (i) => 168 - (160 * values[i]) / high;
  const path = values
    .map((v, i) =>
      !i
        ? "M0 " + y(0)
        : "C" +
          [
            (x(i - 1) + x(i)) / 2,
            y(i - 1),
            (x(i - 1) + x(i)) / 2,
            y(i),
            x(i),
            y(i),
          ].join(" "),
    )
    .join(" ");
  let sel = tip < 0 || tip >= range ? range - 1 : tip,
    prev = values[sel - 1],
    change = prev ? Math.round((values[sel] / prev - 1) * 100) : 0;
  return (
    <section className="card chart">
      <div className="row">
        <h3>Volumen semanal</h3>
        <select
          aria-label="Intervalo"
          value={range}
          onChange={(e) => {
            set(+e.target.value);
            T(-1);
          }}
        >
          {[4, 8, 12].map((n) => (
            <option key={n} value={n}>
              {n} semanas
            </option>
          ))}
        </select>
      </div>
      <div className="amount">
        {fmt(Math.round(values[sel]))} <small>kg</small>{" "}
        {prev > 0 && (
          <em className={change < 0 ? "negative" : ""}>
            <TrendingUp size={14} />
            {change > 0 ? "+" : ""}
            {change}%
          </em>
        )}
      </div>
      <div
        className="plot"
        onPointerLeave={() => T(-1)}
        onPointerMove={(e) => {
          let b = e.currentTarget.getBoundingClientRect();
          T(
            Math.max(
              0,
              Math.min(
                range - 1,
                Math.round(((e.clientX - b.left) / b.width) * (range - 1)),
              ),
            ),
          );
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ top: ((8 + i * 40) / 168) * 100 + "%" }}>
            <small>{i === 4 ? "0" : (high * (4 - i)) / 4000 + "k"}</small>
          </div>
        ))}
        <svg viewBox="0 0 600 168" preserveAspectRatio="none">
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="var(--vio)" stopOpacity=".4" />
              <stop offset="1" stopColor="var(--vio)" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path d={path + "L600 168 H0Z"} fill="url(#fade)" />
          <path
            pathLength="1"
            d={path}
            fill="none"
            stroke="var(--vio)"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {values.map((v, i) => (
          <React.Fragment key={i}>
            <button
              aria-label={
                "Semana " +
                nice(ago(weekday() + 7 * (range - 1 - i))) +
                " " +
                v +
                " kg"
              }
              onClick={() => T(i)}
              style={{ left: x(i) / 6 + "%", top: (y(i) / 168) * 100 + "%" }}
              className={sel === i ? "point on" : "point"}
            />
            {(i === range - 1 ||
              range <= 8 ||
              (i % 2 === 0 && i !== range - 2)) && (
              <small style={{ left: x(i) / 6 + "%" }}>
                {nice(ago(weekday() + 7 * (range - 1 - i)))}
              </small>
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}
function App() {
  const installed = useInstalled();
  useEffect(readySound, []);
  const [command, findCommand] = use("");
  const [exerciseName, inspect] = use("");

  const [st, S] = use<State>(initial.data),
    [page, P] = use(st.active ? 8 : 0),
    [modal, M] = use(""),
    [msg, notify] = use(""),
    [now, N] = use(Date.now()),
    [draft, D] = use<Routine>(null),
    [query, Q] = use(""),
    [filter, F] = use(""),
    [detail, H] = use<Session>(null),
    [mode, U] = use(""),
    [email, E] = use(""),
    [note, Z] = use(""),
    [server, V] = use<any>({}),
    [status, B] = use(""),
    [coach, C] = use<any>({}),
    [annual, A] = use(false),
    [pro, J] = use(false),
    [index, I] = use(0),
    [month, Y] = use(0),
    [selected, G] = use(""),
    [data, DD] = use<any>(null);
  useEffect(() => {
    if (installed && page === 7) go(0);
  }, [installed, page]);
  const rec = useRef(initial),
    busy = useRef(false),
    saved = useRef(""),
    run = st.active,
    guest = account === "guest",
    plus = st.plan !== "Free",
    premium = plus && st.plan !== "Plus",
    trainer = st.plan.startsWith("Coach"),
    all = [...catalog, ...st.custom];
  const save = () => {
    try {
      localStorage.setItem(key + account, JSON.stringify(rec.current));
    } catch {
      notify("Almacenamiento lleno. Exporta una copia.");
    }
  };
  function patch(fields: Partial<State>) {
    let next = { ...rec.current.data, ...fields };
    rec.current = { ...rec.current, data: next, dirty: true };
    save();
    S(next);
  }
  function go(p, play = true) {
    if (p !== page && play) cue("move");
    P(p);
    M("");
    F("");
    Q("");
    G("");
    window.scrollTo(0, 0);
  }
  function alertUser(t) {
    Z("");
    notify(t);
  }
  function fail(e) {
    let text =
      e.message === "Failed to fetch"
        ? "Sin conexión con el servidor"
        : e.message;
    Z(text);
    notify(text);
  }
  function open(m) {
    Z("");
    M(m);
  }
  function persist(login, data) {
    localStorage.setItem(key + "login", JSON.stringify(login));
    if (data) localStorage.setItem(key + login, JSON.stringify(data));
    location.reload();
  }
  async function sync() {
    if (guest || busy.current || !url) return;
    busy.current = true;
    try {
      let old = rec.current;
      if (old.conflict) {
        B("Conflicto");
        return;
      }
      let remote = await api(
        "state",
        old.dirty ? { data: old.data, version: old.version } : null,
      );
      if (
        remote.conflict ||
        (!old.dirty && rec.current.dirty && remote.version !== old.version)
      ) {
        rec.current.conflict = true;
        B("Conflicto");
        save();
        return;
      }
      if (old === rec.current) {
        if (
          old.dirty ||
          remote.version !== old.version ||
          remote.data.plan !== old.data.plan
        ) {
          rec.current = { data: remote.data, version: remote.version };
          S(remote.data);
          save();
        }
      } else if (old.dirty) {
        rec.current.version = remote.version;
        save();
      }
      B("Sincronizado");
    } catch {
      B("Sin sincronizar");
    } finally {
      busy.current = false;
    }
  }
  useEffect(() => {
    const listen = (event) => {
      if (event.key === key + "login" && retrieve("login") !== account)
        location.reload();
    };
    window.addEventListener("storage", listen);
    return () => window.removeEventListener("storage", listen);
  }, []);
  useEffect(() => {
    save();
    if (url)
      api("me")
        .then(V)
        .catch(() => {});
    sync();
    let h = setInterval(() => {
        N((old) =>
          rec.current.data.active || Date.now() - old >= 60000
            ? Date.now()
            : old,
        );
      }, 1000),
      s = setInterval(sync, 12000);
    return () => {
      clearInterval(h);
      clearInterval(s);
    };
  }, []);
  useEffect(() => {
    if (!guest) {
      let h = setTimeout(sync, 550);
      return () => clearTimeout(h);
    }
  }, [st]);
  useEffect(() => {
    if (msg) {
      let h = setTimeout(() => notify(""), 3500);
      return () => clearTimeout(h);
    }
  }, [msg]);
  useEffect(() => {
    const esc = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && !modal) {
        e.preventDefault();
        findCommand("");
        open("search");
      }
      if (e.key === "Escape") M("");
    };
    window.addEventListener("keydown", esc);
    document.body.style.overflow = modal ? "hidden" : "";
    return () => window.removeEventListener("keydown", esc);
  }, [modal]);
  useEffect(() => {
    if (page === 5 && !guest) api("coach").then(C).catch(fail);
    if (page === 10) api("admin").then(DD).catch(fail);
  }, [page, server]);
  {
    (window as any).vyronBack = () => {
      if (modal) {
        M("");
        return true;
      }
      if (page) {
        go(0);
        return true;
      }
      return false;
    };
  }
  function openAccount() {
    if (!url) {
      go(6);
      alertUser("Edición sin conexión. Puedes personalizar tu perfil aquí.");
      return;
    }
    U("Iniciar sesión");
    open("account");
  }
  function choose(plan) {
    if (guest) {
      patch({ plan });
      alertUser("Plan local de prueba · " + plan);
      return;
    }
    api("plan", { plan, annual })
      .then((r) => {
        if (r.url) location.assign(r.url);
        else {
          sync();
          alertUser("Plan de prueba actualizado");
        }
      })
      .catch(fail);
  }
  const hist = st.history,
    thisWeek = hist.filter(
      (s) => day(s.start) >= week() && day(s.start) < week(-1),
    ),
    today = day(),
    next =
      st.routines.find((r) => r.id === st.schedule?.[today]) ||
      st.routines.find((r) => r.id === st.next) ||
      st.routines[0];
  const seconds = run
    ? Math.max(
        0,
        Math.floor(
          ((run.paused || now) - run.start - (run.pauseTime || 0)) / 1000,
        ),
      )
    : 0;
  const rest = run
    ? Math.ceil(((run.rest || 0) - (run.paused || now)) / 1000)
    : 0;
  const done = run?.items.flatMap((e) => e.sets).filter((s) => s.done).length;
  const photoRun = run || next;
  const targetRest = run?.rest;
  useEffect(() => {
    if (!targetRest || run?.paused || targetRest <= Date.now()) return;
    const timeout = window.setTimeout(() => {
      const current = rec.current.data.active;
      if (
        current?.rest === targetRest &&
        !current.paused &&
        Date.now() - targetRest < 4000
      )
        cue("rest");
    }, targetRest - Date.now());
    return () => window.clearTimeout(timeout);
  }, [targetRest, run?.paused]);
  function start(r: Routine) {
    if (!run) {
      cue("start");
      I(0);
      N(Date.now());
      patch({
        active: {
          ...structuredClone(r),
          id: id(),
          start: Date.now(),
          pauseTime: 0,
        },
      });
    }
    go(8, !!run);
  }
  function update(fn) {
    let v = structuredClone(run);
    fn(v);
    patch({ active: v });
  }
  function edit(r?: Routine) {
    D(r ? structuredClone(r) : { name: "", items: [], pic: 0, id: id() });
    open("edit");
  }
  function show(s) {
    H(s);
    open("detail");
  }
  function finish() {
    let s = {
      ...run,
      seconds: Math.max(1, seconds),
      end: Date.now(),
      items: run.items
        .map((e) => ({ ...e, sets: e.sets.filter((r) => r.done) }))
        .filter((e) => e.sets.length),
    };
    if (!s.items.length) return alertUser("Completa al menos una serie.");
    let j = st.routines.findIndex((r) => r.name === run.name);
    patch({
      history: [s, ...hist],
      active: null,
      next: st.routines[(j + 1) % st.routines.length]?.id,
    });
    cue("finish");
    go(3, false);
    H(s);
    open("finished");
  }
  function add(e) {
    if (modal === "select") {
      D({ ...draft, items: [...draft.items, exercise(e)] });
      M("edit");
    } else if (run) {
      update((s) => s.items.push(exercise(e)));
      I(run.items.length);
      M("");
      go(8);
    } else {
      D({ id: id(), name: "", pic: 0, items: [exercise(e)] });
      M("edit");
    }
  }
  function check(r) {
    return (
      Number.isFinite(+r.kg) &&
      +r.kg >= 0 &&
      +r.kg <= 2000 &&
      Number.isInteger(+r.reps) &&
      +r.reps > 0 &&
      +r.reps <= 999
    );
  }
  function list(ss: Session[], limit = 100) {
    return ss.length ? (
      <>
        {ss.slice(0, limit).map((s) => (
          <button className="recent" key={s.id} onClick={() => show(s)}>
            <Photo pic={s.pic} />
            <div className="grow">
              <b>{s.name}</b>
              <small>
                {day(s.start) === today
                  ? "Hoy"
                  : day(s.start) === day(ago(1))
                    ? "Ayer"
                    : nice(s.start)}{" "}
                <i /> {Math.ceil(s.seconds / 60)} min <i /> {fmt(vol(s))} kg
              </small>
            </div>
            <ChevronRight size={17} />
          </button>
        ))}
      </>
    ) : (
      <p>Tus entrenamientos terminados aparecerán aquí.</p>
    );
  }
  function library() {
    return (
      <>
        <input
          placeholder="Buscar ejercicio…"
          value={query}
          onChange={(e) => Q(e.target.value)}
        />
        <div className="chips">
          {["", ...Object.keys(groups)].map((g) => (
            <button
              key={g}
              className={filter === g ? "sel" : ""}
              onClick={() => F(g)}
            >
              {g || "Todos"}
            </button>
          ))}
        </div>
        {query.trim() &&
          !all.some(
            (e) => e.name.toLowerCase() === query.trim().toLowerCase(),
          ) && (
            <button
              className="btn"
              onClick={() => {
                if (!filter) return alertUser("Elige el grupo muscular.");
                let e = { name: query.trim().slice(0, 60), group: filter };
                patch({ custom: [...st.custom, e] });
                Q("");
                add(e);
              }}
            >
              <Plus /> Crear «{query}»
            </button>
          )}
        {all
          .filter(
            (e) =>
              (!filter || filter === e.group) &&
              e.name
                .toLowerCase()
                .normalize("NFD")
                .replace(/\p{M}/gu, "")
                .includes(
                  query.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""),
                ),
          )
          .map((e) => (
            <button key={e.name} className="recent" onClick={() => add(e)}>
              <Dumbbell />
              <div className="grow">
                <b>{e.name}</b>
                <small>{e.group}</small>
              </div>
              <Plus />
            </button>
          ))}
      </>
    );
  }
  function Nav({ i }: { i: number }) {
    let Icon = icons[i];
    return (
      <button
        title={pages[i]}
        aria-current={page === i ? "page" : undefined}
        onClick={() => go(i)}
        className={"navitem n" + i + (page === i ? " active" : "")}
      >
        <Icon size={20} />
        {pages[i]}
      </button>
    );
  }
  function plans() {
    return (
      <>
        <div className="chips">
          {["Individual", "Entrenador"].map((t, i) => (
            <button
              key={t}
              className={pro === !!i ? "sel" : ""}
              onClick={() => J(!!i)}
            >
              {t}
            </button>
          ))}
          <button style={{ marginLeft: "auto" }} onClick={() => A(!annual)}>
            {annual ? "Anual" : "Mensual"} <RefreshCw size={14} />
          </button>
        </div>
        <p>
          Modo de prueba · Sin cargos reales.{" "}
          {guest ? "Puedes explorar cada plan en este dispositivo." : ""}
        </p>
        <div className="grid mini">
          {(pro
            ? [
                [
                  "Coach Plus",
                  14.99,
                  149.99,
                  "10 clientes|Asignación de rutinas|Seguimiento con permiso",
                ],
                [
                  "Coach Premium",
                  19.99,
                  189.99,
                  "30 clientes|Todo lo de Coach Plus|Informes de clientes en PDF",
                ],
              ]
            : [
                [
                  "Free",
                  0,
                  0,
                  "4 rutinas|Registro de series e historial|Descanso y volumen semanal",
                ],
                [
                  "Plus",
                  3.99,
                  34.99,
                  "Rutinas ilimitadas|Carpetas y temporizador a medida|Evolución y récords por ejercicio",
                ],
                [
                  "Premium",
                  4.99,
                  39.99,
                  "Todo lo de Plus|Análisis por grupo muscular|Comparación semanal e informes PDF|Colores personalizados",
                ],
              ]
          ).map(([p, m, y, f]: any) => (
            <section
              key={p}
              className={"card " + (p.includes("Premium") ? "premium" : "")}
            >
              <h3>{p}</h3>
              <h2>
                {(annual ? y : m).toFixed(2).replace(".", ",")} €
                <small> / {annual ? "año" : "mes"}</small>
              </h2>
              {f.split("|").map((v) => (
                <p key={v}>
                  <Check size={14} /> {v}
                </p>
              ))}
              <button
                className="btn"
                disabled={p === st.plan}
                onClick={() => choose(p)}
              >
                {p === st.plan ? "Plan actual" : "Probar " + p}
              </button>
            </section>
          ))}
        </div>
        {!guest && server.billing && (
          <button
            className="btn"
            onClick={() =>
              api("portal", {})
                .then((r) => location.assign(r.url))
                .catch(fail)
            }
          >
            Gestionar suscripción de prueba
          </button>
        )}
      </>
    );
  }
  const titles = [
    "",
    "Mis rutinas",
    "Ejercicios",
    "Historial",
    "Progreso",
    "Entrenador",
    "Ajustes",
    NATIVE_BUILD ? "" : "Descargar VYRON",
    "Entrenar",
    "Planes",
    "Administración",
  ];
  const currentDate = new Date(),
    date = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + month,
      1,
    );
  const scrollDays = Array.from(
    { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
    (_, i) => day(ago(-i, +date)),
  );
  const single = page === 0;
  const myGoal = Math.round((thisWeek.length * 100) / st.goal);
  const groupTotals = Object.keys(groups)
    .map((g) => ({
      g,
      n: thisWeek
        .flatMap((s) => s.items)
        .filter((e) => e.group === g)
        .reduce((a, e) => a + e.sets.length, 0),
    }))
    .sort((a, b) => b.n - a.n);
  function onDay(dt: number) {
    go(3);
    const date = new Date(dt);
    Y(
      (date.getFullYear() - currentDate.getFullYear()) * 12 +
        date.getMonth() -
        currentDate.getMonth(),
    );
    G(day(dt));
  }
  function panel() {
    switch (page) {
      case 0:
        return (
          <>
            <div className="dash overview">
              <section className="hero">
                <img src={hero} alt="" />
                <div className="stripe"></div>
                <div key={photoRun?.id} className="layer">
                  <label>
                    <Zap fill="currentColor" size={15} />
                    {run ? "EN CURSO" : "ENTRENAMIENTO DE HOY"}
                  </label>
                  <h2>{photoRun?.name || "Sesión libre"}</h2>
                  <div className="inline">
                    <Dumbbell />
                    {photoRun?.items.length || 0} ejercicios <i />
                    <Clock3 />
                    {run
                      ? clock(seconds)
                      : "~" +
                        (photoRun?.items.reduce(
                          (a, e) => a + e.sets.length,
                          0,
                        ) * 3 || 0) +
                        " min"}
                  </div>
                  {!!photoRun?.items.length && (
                    <div className="focus-tags">
                      {[...new Set(photoRun.items.map((ex) => ex.group))].map(
                        (group) => (
                          <span key={group}>{group}</span>
                        ),
                      )}
                    </div>
                  )}
                  <div className="heroact">
                    <button
                      className="btn"
                      onClick={() => (photoRun ? start(photoRun) : go(8))}
                    >
                      <Play fill="currentColor" />
                      {run ? "Continuar" : "Empezar entrenamiento"}
                    </button>
                    {!run && (
                      <button
                        className="square"
                        title="Cambiar rutina"
                        onClick={() => open("pick")}
                      >
                        <Ellipsis />
                      </button>
                    )}
                  </div>
                </div>
              </section>
              <Lineup
                routine={photoRun}
                running={!!run}
                history={hist}
                inspect={(name) => {
                  inspect(name);
                  open("logbook");
                }}
                modify={() => (run ? go(8) : edit(next))}
              />
              <section className="card week">
                <div className="row">
                  <h3>Esta semana</h3>
                  <button
                    className="bare"
                    onClick={() => open("goal")}
                    title="Objetivo semanal"
                  >
                    <Target size={19} />
                  </button>
                </div>
                <div className="days">
                  {["L", "M", "X", "J", "V", "S", "D"].map((t, i) => {
                    let dt = ago(weekday() - i),
                      active = thisWeek.some((s) => day(s.start) === day(dt)),
                      planned = st.routines.find(
                        (r) => r.id === st.schedule?.[day(dt)],
                      );
                    return (
                      <button
                        key={i}
                        title={planned?.name}
                        className={
                          (i === weekday() ? "today " : "") +
                          (planned && !active ? "planned" : "")
                        }
                        aria-label={nice(dt, {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                        })}
                        onClick={() => onDay(dt)}
                      >
                        <small>{t}</small>
                        <span className={active ? "filled" : ""}>
                          {active ? (
                            <Check strokeWidth={3} size={17} />
                          ) : (
                            new Date(dt).getDate()
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div>
                  <div className="row">
                    <span>Objetivo semanal</span>
                    <b>
                      {thisWeek.length} <small>/ {st.goal} sesiones</small>
                    </b>
                  </div>
                  <div className="bar">
                    <div style={{ width: Math.min(myGoal, 100) + "%" }} />
                  </div>
                </div>
                <div className="weeknumbers">
                  <div>
                    <Clock3 />
                    {duration(
                      Math.ceil(
                        thisWeek.reduce((a, s) => a + s.seconds, 0) / 60,
                      ),
                    )}
                  </div>
                  <div>
                    <Weight />
                    {fmt(sum(thisWeek))} kg
                  </div>
                </div>
              </section>
              <Tools
                running={!!run}
                onFree={() =>
                  start({ name: "Sesión libre", id: id(), pic: 4, items: [] })
                }
                onWeek={() => open("planner")}
                onNew={() => edit()}
                onCalc={() => open("plates")}
              />
              <Chart history={hist} />
              <MuscleShare history={hist} openSession={show} today={today} />
              <section className="card latest">
                <div className="row">
                  <h3>Actividad reciente</h3>
                  <button className="link" onClick={() => go(3)}>
                    Ver todo <ArrowRight />
                  </button>
                </div>
                {hist.length ? (
                  list(hist, 3)
                ) : (
                  <div className="placeholder">
                    <History />
                    <p>
                      Guarda tu primera sesión para consultar aquí tus series,
                      pesos y tiempos.
                    </p>
                    <button className="soft" onClick={() => go(8)}>
                      Ir a entrenar <ArrowRight />
                    </button>
                  </div>
                )}
              </section>
            </div>
            <div className="row line">
              <h3>Mis rutinas</h3>
              <button className="link" onClick={() => go(1)}>
                Ver todas <ArrowRight />
              </button>
            </div>
            {routineList(3)}
            <Insights
              history={hist}
              openDay={onDay}
              openSession={show}
              today={today}
            />
          </>
        );
      case 1:
        return (
          <>
            <div className="actions">
              <button className="btn" onClick={() => edit()}>
                <Plus />
                Crear rutina
              </button>
              <button className="soft" onClick={() => go(8)}>
                Entrenamiento libre
              </button>
            </div>
            {routineList(999)}
          </>
        );
      case 2:
        return (
          <section className="card">
            <p>
              Pulsa + para añadir un ejercicio{" "}
              {run ? "a tu entrenamiento" : "a una nueva rutina"}. Escribe un
              nombre nuevo y elige su grupo para crear el tuyo.
            </p>
            {library()}
          </section>
        );
      case 3:
        return (
          <div className="dash history">
            <section className="card">
              <div className="row">
                <button
                  className="square"
                  aria-label="Mes anterior"
                  onClick={() => {
                    Y(month - 1);
                    G("");
                  }}
                >
                  <ChevronLeft />
                </button>
                <h3>{cap(nice(+date, { month: "long", year: "numeric" }))}</h3>
                <button
                  className="square"
                  aria-label="Mes siguiente"
                  onClick={() => {
                    Y(month + 1);
                    G("");
                  }}
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="cal">
                {"LMXJVSD".split("").map((t, i) => (
                  <small key={i}>{t}</small>
                ))}
                {scrollDays.map((dt, i) => (
                  <button
                    key={dt}
                    onClick={() => G(selected === dt ? "" : dt)}
                    style={
                      i === 0
                        ? { gridColumn: ((date.getDay() + 6) % 7) + 1 }
                        : {}
                    }
                    className={
                      (selected === dt ? "sel " : "") +
                      (hist.some((s) => day(s.start) === dt) ? "logged" : "")
                    }
                  >
                    {i + 1}
                    {st.schedule?.[dt] ? " ·" : ""}
                  </button>
                ))}
              </div>
              {selected && (
                <>
                  <p>Rutina prevista para el {selected}</p>
                  <select
                    value={st.schedule?.[selected] || ""}
                    onChange={(e) =>
                      patch({
                        schedule: {
                          ...st.schedule,
                          [selected]: e.target.value,
                        },
                        next: selected === today ? null : st.next,
                      })
                    }
                  >
                    <option value="">Sin asignar</option>
                    {st.routines.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </section>
            <section className="card">
              <div className="row">
                <h3>{selected || "Entrenamientos"}</h3>
                {selected && (
                  <button className="link" onClick={() => G("")}>
                    Ver mes
                  </button>
                )}
              </div>
              {list(
                hist.filter((s) =>
                  selected
                    ? day(s.start) === selected
                    : scrollDays.includes(day(s.start)),
                ),
              )}
            </section>
          </div>
        );
      case 4:
        return (
          <div className="dash">
            <Chart history={hist} />
            <section className="card">
              <h3>Series por grupo muscular</h3>
              {premium ? (
                groupTotals.map(({ g, n }) => (
                  <div className="metric" key={g}>
                    <div className="row">
                      {g}
                      <b>{n}</b>
                    </div>
                    <div className="bar">
                      <div
                        style={{
                          width: (100 * n) / (groupTotals[0].n || 1) + "%",
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <button className="soft" onClick={() => go(9)}>
                  <Lock />
                  Ver Premium
                </button>
              )}
            </section>
            <section className="card">
              <h3>Récords y evolución</h3>
              {plus ? (
                <>
                  <select onChange={(e) => Q(e.target.value)} value={query}>
                    <option value="">Elige un ejercicio</option>
                    {Array.from(
                      new Set(hist.flatMap((s) => s.items.map((e) => e.name))),
                    ).map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                  {query &&
                    hist
                      .filter((s) => s.items.some((e) => e.name === query))
                      .map((s, i) => {
                        let kg = Math.max(
                          ...s.items
                            .filter((e) => e.name === query)
                            .flatMap((e) => e.sets.map((r) => +r.kg)),
                        );
                        return (
                          <p key={i} className="row">
                            {nice(s.start)}
                            <b>{fmt(kg)} kg</b>
                          </p>
                        );
                      })}
                </>
              ) : (
                <button className="soft" onClick={() => go(9)}>
                  <Lock />
                  Ver Plus
                </button>
              )}
            </section>
            <section className="card">
              <h3>Resumen de la semana</h3>
              <p>
                {thisWeek.length} sesiones · {fmt(sum(thisWeek))} kg
              </p>
              {premium ? (
                <>
                  <p>
                    Anterior ·{" "}
                    {fmt(
                      sum(
                        hist.filter(
                          (s) =>
                            day(s.start) >= week(1) && day(s.start) < week(),
                        ),
                      ),
                    )}{" "}
                    kg
                  </p>
                  <button
                    className="soft"
                    onClick={() =>
                      (window as any).VyronLocal
                        ? (window as any).VyronLocal.printPdf()
                        : window.print()
                    }
                  >
                    <Printer />
                    Imprimir / PDF
                  </button>
                </>
              ) : (
                <button className="soft" onClick={() => go(9)}>
                  Ver Premium
                </button>
              )}
            </section>
          </div>
        );
      case 8:
        return workout();
      case 9:
        return plans();
      case 7:
        return NATIVE_BUILD || installed ? settings() : downloads();
      case 6:
        return settings();
      case 5:
        return team();
      case 10:
        return (
          <section className="card">
            <h3>Servidor de pruebas</h3>
            {data &&
              Object.entries(data).map(([k, v]) => (
                <p className="row" key={k}>
                  {k}
                  <b>{String(v)}</b>
                </p>
              ))}
          </section>
        );
    }
  }
  function routineList(n) {
    return (
      <div className="grid">
        {st.routines.slice(0, n).map((r) => (
          <section className="card routine" key={r.id}>
            <div className="row">
              <Photo pic={r.pic} />
              <div className="grow">
                <h3>{r.name}</h3>
                <small>
                  {r.items.length} ejercicios {r.folder && " · " + r.folder}
                </small>
              </div>
              <button
                className="square"
                aria-label={"Editar " + r.name}
                onClick={() => edit(r)}
              >
                <Pencil size={16} />
              </button>
            </div>
            {n === 3 && (
              <div className="quick-routine">
                <span>
                  {r.items.reduce((acc, e) => acc + e.sets.length, 0)} series
                </span>
                <button
                  className="link"
                  disabled={!!run}
                  onClick={() => start(r)}
                >
                  <Play />
                  Empezar
                </button>
              </div>
            )}
            {n > 3 && (
              <>
                <p>{r.items.map((e) => e.name).join(" · ")}</p>
                <div className="actions">
                  <button
                    className="btn"
                    disabled={!!run}
                    onClick={() => start(r)}
                  >
                    <Play />
                    Empezar
                  </button>
                  <button
                    className="soft"
                    onClick={() => {
                      patch({
                        next: r.id,
                        schedule: { ...st.schedule, [today]: r.id },
                      });
                      go(0);
                    }}
                  >
                    Para hoy
                  </button>
                </div>
              </>
            )}
          </section>
        ))}
        {!st.routines.length && (
          <button className="soft" onClick={() => edit()}>
            <Plus />
            Crear rutina
          </button>
        )}
      </div>
    );
  }

  function workout() {
    if (!run)
      return (
        <section className="card">
          <h3>Elige una rutina</h3>
          {st.routines.map((r) => (
            <button key={r.id} className="recent" onClick={() => start(r)}>
              <Photo pic={r.pic} />
              <b className="grow">{r.name}</b>
              <Play />
            </button>
          ))}
          <button
            className="btn"
            onClick={() =>
              start({ name: "Sesión libre", id: id(), pic: 4, items: [] })
            }
          >
            <Plus />
            Sesión libre
          </button>
        </section>
      );
    return (
      <>
        <section className="card timer">
          <div className="row">
            <h3>{run.name}</h3>
            <button className="btn" onClick={() => open("finish")}>
              Finalizar
            </button>
          </div>
          <div className="actions">
            <button
              className="soft"
              onClick={() =>
                update((s) => {
                  if (s.paused) {
                    let diff = Date.now() - s.paused;
                    s.pauseTime += diff;
                    if (s.rest) s.rest += diff;
                    s.paused = null;
                  } else s.paused = Date.now();
                })
              }
            >
              {run.paused ? <Play /> : <Pause />}
              {clock(seconds)}
            </button>
            <b>
              {done} series · {fmt(vol(run))} kg
            </b>
            <button
              className="link"
              onClick={() => patch({ focus: !st.focus })}
            >
              <Eye />
              {st.focus ? "Mostrar todo" : "Concentración"}
            </button>
            <button className="link" onClick={() => open("plates")}>
              <Calculator />
              Discos
            </button>
          </div>
          {run.items.length > 0 && (
            <div
              className="session-track"
              role="progressbar"
              aria-label="Series completadas"
              aria-valuenow={done}
              aria-valuemax={run.items.reduce(
                (acc, e) => acc + e.sets.length,
                0,
              )}
            >
              <div
                style={{
                  width:
                    (100 * done) /
                      Math.max(
                        1,
                        run.items.reduce((acc, e) => acc + e.sets.length, 0),
                      ) +
                    "%",
                }}
              />
            </div>
          )}
          {rest > 0 && (
            <div className="row rest">
              <svg
                aria-hidden="true"
                width="26"
                height="26"
                viewBox="0 0 32 32"
                className="clockRing"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="13"
                  fill="none"
                  stroke="currentColor"
                  opacity=".18"
                  strokeWidth="3"
                />
                <circle
                  cx="16"
                  cy="16"
                  r="13"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={
                    1 - Math.min(1, rest / Math.max(1, st.rest))
                  }
                />
              </svg>
              Descanso {clock(rest)}{" "}
              <button onClick={() => update((s) => (s.rest += 15000))}>
                +15 s
              </button>
              <button onClick={() => update((s) => (s.rest = 0))}>
                Omitir
              </button>
            </div>
          )}
        </section>
        {st.focus && run.items.length > 0 && (
          <div className="chips">
            {run.items.map((e, i) => (
              <button
                key={i}
                className={index === i ? "sel" : ""}
                onClick={() => I(i)}
              >
                {i + 1}. {e.name}
              </button>
            ))}
          </div>
        )}
        {run.items.map((e, i) => {
          if (st.focus && i !== Math.min(index, run.items.length - 1))
            return null;
          let last = hist
            .flatMap((s) => s.items)
            .find((v) => v.name === e.name);
          return (
            <section className="card setcard" key={i}>
              <div className="row">
                <h3>{e.name}</h3>
                <button
                  aria-label="Quitar ejercicio"
                  onClick={() => {
                    if (confirm("¿Quitar este ejercicio y sus series?")) {
                      I(0);
                      update((s) => s.items.splice(i, 1));
                    }
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <div className="setrow">
                <span>Serie</span>
                <span>Anterior</span>
                <span>kg</span>
                <span>Reps</span>
                <Check size={17} />
              </div>
              {e.sets.map((r, j) => {
                let old = last?.sets[j];
                return (
                  <div
                    className={"setrow " + (r.done ? "complete" : "")}
                    key={j}
                  >
                    <b>{j + 1}</b>
                    <button
                      title="Copiar serie anterior"
                      disabled={!old || r.done}
                      onClick={() =>
                        update(
                          (s) => (s.items[i].sets[j] = { ...old, done: false }),
                        )
                      }
                    >
                      {old ? old.kg + " × " + old.reps : "—"}
                    </button>
                    {["kg", "reps"].map((k) => (
                      <input
                        key={k}
                        type="number"
                        step={k === "kg" ? 0.25 : 1}
                        aria-label={k + " serie " + (j + 1)}
                        min={0}
                        placeholder={k === "kg" ? "0" : "—"}
                        inputMode={k === "kg" ? "decimal" : "numeric"}
                        disabled={r.done}
                        value={r[k]}
                        onChange={(ev) =>
                          update(
                            (s) => (s.items[i].sets[j][k] = ev.target.value),
                          )
                        }
                      />
                    ))}
                    <button
                      className="tick"
                      aria-pressed={r.done}
                      disabled={!!run.paused}
                      aria-label={"Marcar serie " + (j + 1)}
                      onClick={() => {
                        if (!r.done && !check(r))
                          return alertUser(
                            "Introduce repeticiones enteras entre 1 y 999 y un peso entre 0 y 2000 kg.",
                          );
                        update((s) => {
                          if (!r.done) cue("set");
                          s.items[i].sets[j] = {
                            ...r,
                            kg: r.kg || "0",
                            done: !r.done,
                          };
                          s.rest = r.done ? 0 : Date.now() + st.rest * 1000;
                        });
                      }}
                    >
                      <Check size={18} />
                    </button>
                  </div>
                );
              })}
              <div className="row">
                <button
                  className="link"
                  onClick={() =>
                    update((s) =>
                      s.items[i].sets.push(
                        row(e.sets.at(-1)?.kg, e.sets.at(-1)?.reps),
                      ),
                    )
                  }
                >
                  <Plus />
                  Añadir serie
                </button>
                {e.sets.length > 1 && !e.sets.at(-1).done && (
                  <button
                    className="link"
                    onClick={() => update((s) => s.items[i].sets.pop())}
                  >
                    <Minus />
                    Quitar
                  </button>
                )}
              </div>
            </section>
          );
        })}
        <div className="actions">
          <button
            className="soft"
            onClick={() => {
              Q("");
              F("");
              open("extra");
            }}
          >
            <Plus />
            Añadir ejercicio
          </button>
          <button
            className="danger"
            onClick={() => {
              if (confirm("¿Descartar toda la sesión?")) {
                patch({ active: null });
                go(0);
              }
            }}
          >
            Descartar sesión
          </button>
        </div>
      </>
    );
  }
  function downloads() {
    if (NATIVE_BUILD) return null;
    const mobile = /Android|iPhone|iPad/.test(navigator.userAgent);
    return (
      <>
        <p>
          Versión 0.3. Si tienes otra versión abierta, ciérrala antes de iniciar
          la nueva. Comprueba el número junto al logotipo.
        </p>
        <div className="grid mini">
          <section className="card">
            <Monitor />
            <h3>Ordenador</h3>
            <p>
              VYRON 0.3 para Windows 10 y 11 de 64 bits. Guarda los datos en tu
              equipo. También puedes instalar la web desde Chrome o Edge en
              Linux, Mac o Windows.
            </p>
            {url ? (
              <a className="btn" href="/VYRON-0.3-Windows.exe" download>
                <Download />
                Descargar para PC
              </a>
            ) : (window as any).vyronDownload ? (
              <button
                className="btn"
                onClick={() => (window as any).vyronDownload(0)}
              >
                <Download />
                Descargar para PC
              </button>
            ) : (
              <p>El ejecutable está incluido en el paquete de VYRON.</p>
            )}
          </section>
          <section className="card">
            <Smartphone />
            <h3>Android</h3>
            <p>
              {PLAY_URL
                ? "Disponible en Google Play."
                : "La APK de prueba 0.3 se instala por separado. Si ya usabas una versión anterior, exporta tu copia JSON desde Ajustes antes de cambiar."}
            </p>
            {PLAY_URL ? (
              <a className="btn" href={PLAY_URL}>
                Ir a Google Play
              </a>
            ) : url ? (
              <a className="btn" href="/VYRON-0.3-Android.apk" download>
                <Download />
                Descargar APK de prueba
              </a>
            ) : (window as any).vyronDownload ? (
              <button
                className="btn"
                onClick={() => (window as any).vyronDownload(1)}
              >
                <Download />
                Descargar APK de prueba
              </button>
            ) : (
              <p>Usa la APK del paquete de pruebas.</p>
            )}
          </section>
          <section className="card">
            <Globe />
            <h3>Web y iPhone</h3>
            <p>
              En Safari pulsa Compartir y Añadir a pantalla de inicio. En Chrome
              o Edge abre el menú y selecciona Instalar aplicación. Se requiere
              HTTPS o localhost.
            </p>
            <button
              className="soft"
              onClick={async () => {
                if (install) {
                  await install.prompt();
                  install = null;
                } else
                  alertUser(
                    "Si tu navegador no ofrece instalar, abre la web en Chrome, Edge o Safari.",
                  );
              }}
            >
              Instalar web
            </button>
          </section>
        </div>
        <section className="card line">
          <h3>¿Quieres ver tu cuenta en varios dispositivos?</h3>
          <p>
            Accede desde la misma web de VYRON con tu cuenta en cada equipo. Las
            ediciones locales para Windows y Android funcionan por separado.{" "}
            {mobile
              ? ""
              : "Para probar el móvil desde el PC, abre la web a tamaño estrecho."}
          </p>
        </section>
      </>
    );
  }
  function settings() {
    return (
      <div className="grid mini">
        <section className="card">
          <User />
          <h3>Tu perfil</h3>
          <p>
            {guest
              ? "Perfil local · " +
                (st.demo ? "Datos de ejemplo" : "En este dispositivo")
              : account + " · " + status}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let d = new FormData(e.currentTarget);
              patch({
                name: String(d.get("name")).trim() || "Atleta",
                goal: +d.get("goal"),
                rest: plus ? +d.get("rest") : 90,
              });
              alertUser("Perfil guardado");
            }}
          >
            <label>
              Nombre
              <input
                name="name"
                required
                maxLength={32}
                defaultValue={st.name}
              />
            </label>
            <label>
              Objetivo semanal
              <input
                type="number"
                min={1}
                max={14}
                name="goal"
                defaultValue={st.goal}
                required
              />
            </label>
            <label>
              Descanso en segundos {plus ? "" : "· Plus"}
              <input
                type="number"
                min={0}
                max={1200}
                name="rest"
                required
                defaultValue={st.rest}
                disabled={!plus}
              />
            </label>
            <button className="btn">Guardar perfil</button>
          </form>
          {guest ? (
            <>
              {url ? (
                <button className="soft" onClick={openAccount}>
                  <LogIn />
                  Acceder o registrarme
                </button>
              ) : (
                <p>
                  Abre la versión web con el servidor incluido para registrar
                  una cuenta y sincronizar equipos.
                </p>
              )}
              {st.demo && (
                <button className="soft" onClick={() => open("clear")}>
                  Empezar sin ejemplos
                </button>
              )}
            </>
          ) : (
            <>
              <button
                className="soft"
                onClick={() => {
                  if (
                    rec.current.dirty &&
                    !confirm(
                      "Quedan cambios sin sincronizar. ¿Descartarlos y salir?",
                    )
                  )
                    return;
                  api("logout", {})
                    .then(() => {
                      localStorage.removeItem(key + account);
                      persist("guest", null);
                    })
                    .catch(fail);
                }}
              >
                Cerrar sesión
              </button>
              <button
                className="soft"
                onClick={() =>
                  api("sessions")
                    .then((j) => {
                      DD(j);
                      open("sessions");
                    })
                    .catch(fail)
                }
              >
                Dispositivos conectados
              </button>
              <button
                className="soft"
                onClick={() =>
                  api("two", {})
                    .then((j) => {
                      DD(j);
                      open("two");
                    })
                    .catch(fail)
                }
              >
                Verificación en dos pasos
              </button>
            </>
          )}
        </section>
        <section className="card">
          <Settings />
          <h3>Preferencias</h3>
          <button className="soft" onClick={() => patch({ light: !st.light })}>
            {st.light ? <Moon /> : <Sun />}Tema {st.light ? "oscuro" : "claro"}
          </button>
          {premium && (
            <div className="chips">
              {["#a17aff", "#ea87bf", "#54cabe"].map((t) => (
                <button
                  style={{ color: t }}
                  key={t}
                  onClick={() => patch({ theme: t })}
                >
                  ●
                </button>
              ))}
            </div>
          )}
          <p>Suscripción de prueba</p>
          <button className="soft" onClick={() => go(9)}>
            <Crown />
            {st.plan} · Cambiar plan
          </button>
          {!NATIVE_BUILD && !installed && (
            <>
              <p>Instala la app o consulta las versiones disponibles.</p>
              <button className="soft" onClick={() => go(7)}>
                <Download />
                Descargas
              </button>
            </>
          )}
          <button className="soft" onClick={() => go(5)}>
            <UsersRound />
            Entrenador
          </button>
          {server.admin && (
            <button className="soft" onClick={() => go(10)}>
              Administración
            </button>
          )}
        </section>
        <SoundSettings />
        <section className="card">
          <Save />
          <h3>Tus datos</h3>
          <p>La copia contiene tus registros. Guárdala en un lugar privado.</p>
          <button
            className="soft"
            onClick={() =>
              download(JSON.stringify(st), "VYRON-" + today + ".json")
            }
          >
            <FileDown />
            Exportar JSON
          </button>
          <label className="soft" style={{ cursor: "pointer" }}>
            Importar copia
            <input
              hidden
              type="file"
              accept=".json"
              onChange={async (e) => {
                try {
                  let v = JSON.parse(await e.target.files[0].text());
                  if (
                    !validData(v) ||
                    !Array.isArray(v.history) ||
                    !Array.isArray(v.routines) ||
                    !Array.isArray(v.custom) ||
                    typeof v.name !== "string" ||
                    [
                      ...v.routines,
                      ...v.history,
                      ...(v.active ? [v.active] : []),
                    ].some(
                      (r) =>
                        !r.items.every(
                          (e) =>
                            Array.isArray(e.sets) && typeof e.name === "string",
                        ),
                    )
                  )
                    throw Error();
                  if (confirm("¿Sustituir tus datos por esta copia?")) {
                    patch({ ...fresh(), active: null, ...v, plan: st.plan });
                    go(0);
                  }
                } catch {
                  alertUser("Copia no válida");
                }
              }}
            />
          </label>
          {status === "Conflicto" && (
            <>
              <p>
                Hay cambios en otro dispositivo. Exporta una copia antes de
                recuperar los del servidor.
              </p>
              <button
                className="soft"
                onClick={() =>
                  api("state")
                    .then((j) => persist(account, j))
                    .catch(fail)
                }
              >
                Usar copia del servidor
              </button>
            </>
          )}
          <button
            className="danger"
            onClick={() => {
              if (guest) open("clear");
              else open("delete");
            }}
          >
            {guest ? "Restablecer datos" : "Eliminar cuenta"}
          </button>
        </section>
      </div>
    );
  }
  function team() {
    const action = (a, extra = {}) =>
      api("coach", { a, ...extra })
        .then((j) => {
          C(j);
          sync();
        })
        .catch(fail);
    return (
      <>
        <section className="card">
          <h3>Vincular entrenador</h3>
          <p>
            Al canjear una invitación compartes con tu entrenador tu nombre,
            historial de sesiones terminadas y series. Podrá asignarte rutinas.
            Puedes retirar el permiso cuando quieras.
          </p>
          {guest ? (
            <button className="btn" onClick={openAccount}>
              Acceder desde la web
            </button>
          ) : coach.parent ? (
            <button className="soft" onClick={() => action("unlink")}>
              Desvincular a {coach.parent}
            </button>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                action("join", {
                  code: new FormData(e.currentTarget).get("code"),
                });
              }}
            >
              <input required name="code" placeholder="Código de invitación" />
              <button className="btn">Aceptar y vincular</button>
            </form>
          )}
        </section>
        <section className="card line">
          <h3>Panel de entrenador</h3>
          {trainer && !guest ? (
            <>
              <p>
                Clientes vinculados · {coach.clients?.length || 0} de{" "}
                {st.plan === "Coach Plus" ? 10 : 30}
              </p>
              <button className="btn" onClick={() => action("invite")}>
                Crear invitación
              </button>
              {coach.code && (
                <p>
                  Código de un solo uso · 24 h <b>{coach.code}</b>
                </p>
              )}
              {coach.clients?.map((c) => (
                <section className="card line" key={c.id}>
                  <h3>{c.name}</h3>
                  <p>
                    {c.count} sesiones · {fmt(c.volume)} kg acumulados
                  </p>
                  {c.recent.map((s, i) => (
                    <details key={i}>
                      <summary>
                        {nice(s.start)} · {s.name}
                      </summary>
                      {s.items.map((e, j) => (
                        <p key={j}>
                          {e.name} ·{" "}
                          {e.sets.map((r) => r.kg + "×" + r.reps).join(", ")}
                        </p>
                      ))}
                    </details>
                  ))}
                  <div className="actions">
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value)
                          action("assign", {
                            client: c.id,
                            routine: e.target.value,
                          });
                        e.target.value = "";
                      }}
                    >
                      <option value="">Asignar rutina</option>
                      {st.routines.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    {st.plan === "Coach Premium" && (
                      <button
                        className="soft"
                        onClick={() => {
                          DD(c);
                          open("report");
                        }}
                      >
                        Informe
                      </button>
                    )}
                    <button onClick={() => action("remove", { client: c.id })}>
                      Desvincular
                    </button>
                  </div>
                </section>
              ))}
            </>
          ) : (
            <>
              <p>
                Gestiona clientes y envía rutinas desde una cuenta web de
                entrenador.
              </p>
              <button
                className="soft"
                onClick={() => {
                  J(true);
                  go(9);
                }}
              >
                Ver planes Coach
              </button>
            </>
          )}
        </section>
      </>
    );
  }
  function dialog() {
    switch (modal) {
      case "plates":
        return <PlateCalculator />;
      case "logbook":
        return (
          <Logbook name={exerciseName} history={hist} openSession={show} />
        );
      case "planner":
        return !st.routines.length ? (
          <>
            <h2>Planificar semana</h2>
            <p>Primero crea la rutina que quieras programar.</p>
            <button className="btn" onClick={() => edit()}>
              Crear rutina
            </button>
          </>
        ) : (
          <Planner
            data={st}
            save={(schedule) => {
              patch({
                schedule,
                next:
                  schedule[today] || (st.schedule?.[today] ? null : st.next),
              });
              M("");
              alertUser("Semana guardada");
            }}
          />
        );
      case "search": {
        const norm = (s: string) =>
          s
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        const actions = [
          {
            label: run ? "Continuar sesión" : "Empezar entrenamiento",
            fn: () => (photoRun ? start(photoRun) : go(8)),
          },
          { label: "Crear rutina", fn: () => edit() },
          { label: "Calculadora de discos", fn: () => open("plates") },
          { label: "Planificar semana", fn: () => open("planner") },
          {
            label: "Actividad diaria",
            fn: () => {
              go(0);
              requestAnimationFrame(() =>
                document.getElementById("actividad")?.scrollIntoView(),
              );
            },
          },
          ...[0, 1, 2, 3, 4, 5, 6, 9].map((n) => ({
            label: pages[n],
            fn: () => go(n),
          })),
          {
            label: "Sonido y movimiento",
            fn: () => {
              go(6);
              requestAnimationFrame(() =>
                document
                  .querySelector(".sound")
                  ?.scrollIntoView({ block: "center" }),
              );
            },
          },
          ...st.routines.map((r) => ({
            label: "Editar · " + r.name,
            fn: () => edit(r),
          })),
          ...all.map((e) => ({
            label: "Ejercicio · " + e.name,
            fn: () => {
              go(2);
              Q(e.name);
            },
          })),
        ]
          .filter((a) => norm(a.label).includes(norm(command.trim())))
          .slice(0, 10);
        return (
          <>
            <h2>Acceso rápido</h2>
            <input
              placeholder="Busca una rutina, ejercicio o sección…"
              aria-label="Buscar en VYRON"
              autoFocus
              value={command}
              onChange={(e) => findCommand(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && actions.length) actions[0].fn();
              }}
            />
            {actions.length ? (
              actions.map((a, i) => (
                <button key={i} className="search-item" onClick={a.fn}>
                  {a.label}
                  <ChevronRight size={16} />
                </button>
              ))
            ) : (
              <p>No hay resultados para esa búsqueda.</p>
            )}
          </>
        );
      }
      case "report":
        return (
          <>
            <h2>{data.name}</h2>
            <p>
              {data.count} sesiones · {fmt(data.volume)} kg acumulados
            </p>
            {data.recent.map((s, i) => (
              <div key={i}>
                <h3>
                  {nice(s.start)} · {s.name}
                </h3>
                {s.items.map((e, j) => (
                  <p key={j}>
                    {e.name} ·{" "}
                    {e.sets.map((r) => r.kg + "×" + r.reps).join(", ")}
                  </p>
                ))}
              </div>
            ))}
            <button
              className="btn"
              onClick={() =>
                (window as any).VyronLocal
                  ? (window as any).VyronLocal.printPdf()
                  : window.print()
              }
            >
              Imprimir / PDF
            </button>
          </>
        );
      case "two":
        return (
          <>
            <h2>Verificación en dos pasos</h2>
            {data.url && (
              <>
                <p>Escanea el código desde tu aplicación de autenticación.</p>
                <QRCodeSVG marginSize={3} value={data.url} size={180} />
              </>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                api(
                  "verify2",
                  Object.fromEntries(new FormData(e.currentTarget)),
                )
                  .then(() => {
                    M("");
                    alertUser("Preferencia actualizada");
                  })
                  .catch(fail);
              }}
            >
              <input
                required
                name="password"
                type="password"
                placeholder="Contraseña"
              />
              <input required name="token" placeholder="Código actual" />
              <button className="btn">
                {data.url ? "Activar" : "Desactivar"}
              </button>
            </form>
          </>
        );
      case "sessions":
        return (
          <>
            <h2>Sesiones web</h2>
            {data.list.map((s, i) => (
              <p key={i}>
                {s.agent} {s.current ? " · Actual" : ""}
              </p>
            ))}
            <button
              className="btn"
              onClick={() =>
                api("revoke", {})
                  .then(() => M(""))
                  .catch(fail)
              }
            >
              Cerrar las demás sesiones
            </button>
          </>
        );
      case "delete":
        return (
          <>
            <h2>Eliminar cuenta y registros</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                api("delete", Object.fromEntries(new FormData(e.currentTarget)))
                  .then(() => {
                    localStorage.removeItem(key + account);
                    persist("guest", null);
                  })
                  .catch(fail);
              }}
            >
              <input
                type="password"
                name="password"
                placeholder="Contraseña"
                required
              />
              <button className="danger">Eliminar definitivamente</button>
            </form>
          </>
        );
      case "recovery":
        return (
          <>
            <h2>Guarda tu clave de recuperación</h2>
            <p>
              Se muestra solo una vez. Anótala fuera del dispositivo. Servirá
              para cambiar tu contraseña si pierdes el acceso.
            </p>
            <code>{data.code}</code>
            <button
              className="btn line"
              onClick={() => persist(data.login, data.state)}
            >
              Ya la he guardado
            </button>
          </>
        );
      case "account":
        return (
          <>
            <h2>{mode}</h2>
            {!url ? (
              <p>
                Esta edición funciona en local. Para sincronizar, usa la versión
                web de VYRON con el servidor incluido en el proyecto.
              </p>
            ) : (
              <>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    api(
                      mode === "Iniciar sesión"
                        ? "login"
                        : mode === "Registrarme"
                          ? "register"
                          : "recover",
                      Object.fromEntries(new FormData(e.currentTarget)),
                    )
                      .then((j) => {
                        if (j.code) {
                          DD(j);
                          M("recovery");
                        } else {
                          const backup = retrieve(j.login);
                          persist(j.login, backup?.dirty ? backup : j.state);
                        }
                      })
                      .catch(fail);
                  }}
                >
                  {mode === "Registrarme" && (
                    <input
                      name="name"
                      placeholder="Nombre"
                      required
                      maxLength={32}
                    />
                  )}
                  <input
                    type="email"
                    placeholder="Correo electrónico"
                    name="email"
                    required
                    value={email}
                    onChange={(e) => E(e.target.value)}
                  />
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={10}
                    placeholder="Contraseña · mínimo 10 caracteres"
                  />
                  {mode === "Iniciar sesión" && (
                    <input
                      placeholder="Código 2FA si está activado"
                      name="token"
                    />
                  )}
                  {mode === "Recuperar acceso" && (
                    <input
                      name="code"
                      placeholder="Clave de recuperación"
                      required
                    />
                  )}
                  <button className="btn">{mode}</button>
                </form>
                {["Iniciar sesión", "Registrarme", "Recuperar acceso"]
                  .filter((m) => m !== mode)
                  .map((m) => (
                    <button
                      key={m}
                      className="link line"
                      onClick={() => {
                        U(m);
                        Z("");
                      }}
                    >
                      {m}
                    </button>
                  ))}
                <p>
                  Servidor de pruebas. Usa datos ficticios. El perfil local se
                  conserva por separado.
                </p>
              </>
            )}
          </>
        );
      case "clear":
        return (
          <>
            <h2>Tu propio registro</h2>
            <p>
              Se borrará el historial de este perfil local y se conservarán las
              tres rutinas iniciales. Exporta antes si quieres guardar tus
              cambios.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                let freshData = fresh(
                  String(new FormData(e.currentTarget).get("name")),
                );
                persist("guest", { data: freshData, version: 0 });
              }}
            >
              <input
                name="name"
                required
                maxLength={32}
                defaultValue={st.name}
              />
              <button className="btn">Empezar de cero</button>
            </form>
          </>
        );
      case "goal":
        return (
          <>
            <h2>Objetivo semanal</h2>
            <p>Sesiones que quieres completar cada semana</p>
            <div className="chips">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  className={st.goal === n ? "sel" : ""}
                  key={n}
                  onClick={() => {
                    patch({ goal: n });
                    M("");
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      case "pick":
        return (
          <>
            <h2>Entrenamiento de hoy</h2>
            {st.routines.map((r) => (
              <button
                key={r.id}
                className="recent"
                onClick={() => {
                  patch({
                    next: r.id,
                    schedule: { ...st.schedule, [today]: r.id },
                  });
                  M("");
                }}
              >
                <Photo pic={r.pic} />
                {r.name}
                {r.id === next?.id && <Check />}
              </button>
            ))}
            <button className="link" onClick={() => go(8)}>
              Entrenamiento libre
            </button>
          </>
        );
      case "finish":
        return (
          <>
            <h2>¿Finalizar sesión?</h2>
            <p>
              Solo se guardarán las {done} series marcadas. Volumen total de{" "}
              {fmt(vol(run))} kg.
            </p>
            <button className="btn" onClick={finish}>
              Guardar entrenamiento
            </button>
          </>
        );
      case "finished":
      case "detail":
        return (
          <>
            {modal === "finished" && (
              <div className="victory">
                <svg
                  width={84}
                  height={84}
                  viewBox="0 0 84 84"
                  aria-hidden="true"
                >
                  <circle
                    cx="42"
                    cy="42"
                    r="37"
                    fill="none"
                    stroke="var(--bd)"
                    strokeWidth={4}
                  />
                  <circle
                    pathLength={1}
                    strokeDasharray={1}
                    cx="42"
                    cy="42"
                    r="37"
                    fill="none"
                    stroke="var(--mint)"
                    strokeWidth={4}
                  />
                  <path
                    d="M27 42l10 10 20-21"
                    fill="none"
                    stroke="var(--mint)"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div>
                  <strong>¡Sesión guardada!</strong>
                  <p>
                    {detail.items.reduce((acc, e) => acc + e.sets.length, 0)}{" "}
                    series ·{" "}
                    {detail.items.reduce(
                      (acc, e) => acc + e.sets.reduce((v, r) => v + +r.reps, 0),
                      0,
                    )}{" "}
                    repeticiones
                  </p>
                  <small>
                    {thisWeek.length} de {st.goal} sesiones esta semana
                  </small>
                </div>
              </div>
            )}
            <h2>{detail.name}</h2>
            <p>
              {nice(detail.start)} · {clock(detail.seconds)} ·{" "}
              {fmt(vol(detail))} kg
            </p>
            {detail.items.map((e, i) => (
              <div className="recent" key={i}>
                <div>
                  <b>{e.name}</b>
                  <small style={{ display: "block", lineHeight: "1.65" }}>
                    {e.sets.map((r) => r.kg + " kg × " + r.reps).join("  ·  ")}
                  </small>
                </div>
              </div>
            ))}
            <div className="actions">
              <button
                className="soft"
                onClick={() =>
                  edit({
                    id: id(),
                    name: detail.name,
                    pic: detail.pic,
                    items: detail.items.map((e) => ({
                      ...e,
                      sets: e.sets.map((r) => ({ ...r, done: false })),
                    })),
                  })
                }
              >
                Guardar como rutina
              </button>
              <button
                className="danger"
                onClick={() => {
                  if (confirm("¿Eliminar esta sesión?")) {
                    patch({ history: hist.filter((s) => s.id !== detail.id) });
                    M("");
                  }
                }}
              >
                Eliminar
              </button>
            </div>
          </>
        );
      case "extra":
      case "select":
        return (
          <>
            <h2>Añadir ejercicio</h2>
            {library()}
          </>
        );
      case "edit":
        return (
          <>
            <h2>
              {st.routines.some((r) => r.id === draft.id)
                ? "Editar rutina"
                : "Nueva rutina"}
            </h2>
            <input
              placeholder="Nombre de la rutina"
              maxLength={42}
              value={draft.name}
              onChange={(e) => D({ ...draft, name: e.target.value })}
            />
            {plus && (
              <input
                placeholder="Carpeta"
                value={draft.folder || ""}
                onChange={(e) => D({ ...draft, folder: e.target.value })}
              />
            )}
            <div className="chips">
              {photos.map((p, i) => (
                <button
                  key={i}
                  className={draft.pic === i ? "sel" : ""}
                  onClick={() => D({ ...draft, pic: i })}
                >
                  <Photo pic={i} />
                </button>
              ))}
            </div>
            {draft.items.map((e, i) => (
              <div className="recent compact" key={i}>
                <div className="grow">
                  <b>{e.name}</b>
                  <small>{e.sets.length} series</small>
                </div>
                {[Minus, Plus, ArrowUp, ArrowDown, Trash2].map((Icon, j) => (
                  <button
                    title={
                      [
                        "Quitar serie",
                        "Añadir serie",
                        "Subir",
                        "Bajar",
                        "Eliminar",
                      ][j]
                    }
                    key={j}
                    onClick={() => {
                      let items = structuredClone(draft.items);
                      if (j === 0 && e.sets.length > 1) items[i].sets.pop();
                      if (j === 1) items[i].sets.push(row());
                      if (j === 2 && i)
                        items.splice(i - 1, 0, items.splice(i, 1)[0]);
                      if (j === 3)
                        items.splice(i + 1, 0, items.splice(i, 1)[0]);
                      if (j === 4) items.splice(i, 1);
                      D({ ...draft, items });
                    }}
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            ))}
            <div className="actions">
              <button
                className="soft"
                onClick={() => {
                  F("");
                  Q("");
                  M("select");
                }}
              >
                + Ejercicio
              </button>
              <button
                className="btn"
                onClick={() => {
                  if (!draft.name.trim() || !draft.items.length)
                    return alertUser("Ponle nombre y añade un ejercicio.");
                  let old = st.routines.some((r) => r.id === draft.id);
                  if (!old && !plus && st.routines.length >= 4) return go(9);
                  patch({
                    routines: old
                      ? st.routines.map((r) => (r.id === draft.id ? draft : r))
                      : [draft, ...st.routines],
                  });
                  M("");
                  go(1);
                }}
              >
                Guardar
              </button>
              {st.routines.some((r) => r.id === draft.id) && (
                <button
                  className="danger"
                  onClick={() => {
                    if (confirm("¿Borrar rutina?")) {
                      patch({
                        routines: st.routines.filter((r) => r.id !== draft.id),
                      });
                      M("");
                    }
                  }}
                >
                  Borrar
                </button>
              )}
            </div>
          </>
        );
    }
  }
  return (
    <div
      className={"app " + (st.light ? "light" : "")}
      style={
        premium && st.theme
          ? ({ "--vio": st.theme } as React.CSSProperties)
          : {}
      }
    >
      <aside>
        <Logo />
        <div className="navgroup">
          {[0, 1, 2, 3, 4].map((i) => (
            <Nav key={i} i={i} />
          ))}
        </div>
        <div className="navgroup">
          <Nav i={5} />
          <Nav i={6} />
        </div>
        <SideMonth data={st} openDay={onDay} today={today} />
        <div className="grow" />
        <button className="promo" onClick={() => go(9)}>
          <Crown />
          <strong>VYRON {st.plan === "Free" ? "Premium" : st.plan}</strong>
          <span>
            Ver planes <ArrowRight size={14} />
          </span>
        </button>
        <button className="profile" onClick={() => go(6)}>
          <span className="avatar">{st.name[0]?.toUpperCase()}</span>
          <div className="grow">
            <b>{st.name}</b>
            <small>
              {guest
                ? st.demo
                  ? "Perfil de ejemplo"
                  : "Perfil local"
                : status}
            </small>
          </div>
          <Settings size={17} />
        </button>
      </aside>
      <main>
        <div className={single ? "wrap home" : "wrap"} key={page}>
          <div className="mobilebar">
            <Logo />
            <button
              title="Buscar"
              onClick={() => {
                findCommand("");
                open("search");
              }}
            >
              <Search />
            </button>
            {!NATIVE_BUILD && !installed && (
              <>
                <button
                  aria-label="Descargas"
                  title="Descargas"
                  onClick={() => go(7)}
                >
                  <Download />
                </button>
              </>
            )}
            <button className="avatar" title="Ajustes" onClick={() => go(6)}>
              {st.name[0]}
            </button>
          </div>
          <header>
            <div>
              <h1>
                {single ? (
                  <>
                    Hola, {st.name}
                    <span>.</span>
                  </>
                ) : (
                  titles[page]
                )}
              </h1>
              {single && (
                <div className="date">
                  <CalendarDays size={16} />
                  {cap(dateLong())}
                </div>
              )}
            </div>
            <div className="actions">
              <button
                className="soft quick-search"
                title="Buscar (Ctrl + K)"
                onClick={() => {
                  findCommand("");
                  open("search");
                }}
              >
                <Search />
                <kbd>Ctrl K</kbd>
              </button>
              {single && (
                <button
                  className="soft explore"
                  onClick={() =>
                    document.getElementById("actividad")?.scrollIntoView({
                      behavior:
                        document.documentElement.classList.contains("still") ||
                        matchMedia("(prefers-reduced-motion: reduce)").matches
                          ? "instant"
                          : "smooth",
                    })
                  }
                >
                  <Activity />
                  Actividad diaria <ChevronDown />
                </button>
              )}
              {!NATIVE_BUILD && !installed && (
                <>
                  <button className="soft" onClick={() => go(7)}>
                    <Download />
                    Descargar app
                  </button>
                </>
              )}
              {guest ? (
                <button className="soft" onClick={openAccount}>
                  <User />
                  {url ? "Iniciar sesión" : "Mi perfil"}
                </button>
              ) : (
                <span>{status}</span>
              )}
            </div>
          </header>
          {run && page !== 8 && page !== 0 && (
            <button className="btn resume" onClick={() => go(8)}>
              Continuar · {clock(seconds)}
            </button>
          )}
          {panel()}
          <footer>
            {guest && st.demo ? (
              <button onClick={() => open("clear")}>
                Datos de ejemplo · Empezar con mi perfil{" "}
                <ArrowRight size={14} />
              </button>
            ) : (
              <span>{guest ? "Guardado local" : status}</span>
            )}
            <button onClick={() => go(9)}>Planes</button>
            <button onClick={() => go(5)}>Entrenador</button>
          </footer>
        </div>
      </main>
      <nav>
        {[0, 1, 8, 4, 3].map((i) => (
          <Nav key={i} i={i} />
        ))}
      </nav>
      {modal && (
        <div className="overlay" onClick={() => M("")}>
          <section
            className="dialog card"
            role="dialog"
            aria-modal="true"
            key={modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              aria-label="Cerrar"
              onClick={() => M(modal === "select" ? "edit" : "")}
            >
              <X />
            </button>
            {dialog()}
            {note && <p className="danger">{note}</p>}
          </section>
        </div>
      )}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
