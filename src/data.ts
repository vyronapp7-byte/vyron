import a from "./photos/0.jpg";
import b from "./photos/1.jpg";
import c from "./photos/2.jpg";
import d from "./photos/3.jpg";
import e from "./photos/4.jpg";
import f from "./photos/5.jpg";
export const photos = [a, b, c, d, e, f];
export const groups = {
  Pecho: [
    "Press de banca",
    "Press inclinado",
    "Aperturas con mancuernas",
    "Flexiones",
    "Fondos en paralelas",
    "Cruce en polea",
    "Press de pecho en máquina",
    "Press plano con mancuernas",
  ],
  Espalda: [
    "Jalón al pecho",
    "Remo con barra",
    "Dominadas",
    "Remo en polea",
    "Remo con mancuerna",
    "Pullover en polea",
    "Peso muerto",
    "Dominadas asistidas",
  ],
  Piernas: [
    "Sentadilla",
    "Prensa de piernas",
    "Peso muerto rumano",
    "Extensión de cuádriceps",
    "Curl femoral",
    "Elevación de gemelos",
    "Hip thrust",
    "Zancadas",
    "Sentadilla búlgara",
    "Sentadilla hack",
    "Abducción de cadera",
    "Sentadilla frontal",
  ],
  Hombros: [
    "Press militar",
    "Elevaciones laterales",
    "Pájaros",
    "Face pull",
    "Press Arnold",
    "Elevación frontal",
  ],
  Bíceps: [
    "Curl con barra",
    "Curl martillo",
    "Curl con mancuernas",
    "Curl predicador",
    "Curl inclinado",
  ],
  Tríceps: [
    "Extensión en polea",
    "Press francés",
    "Extensión sobre cabeza",
    "Fondos en banco",
    "Press cerrado",
  ],
  Core: [
    "Crunch",
    "Elevación de piernas",
    "Rueda abdominal",
    "Giro ruso",
    "Crunch en polea",
  ],
};
export const fmt = (n: number) =>
  n.toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: true });
export const id = () =>
  crypto.randomUUID?.() || Date.now() + Math.random().toString(36);
export const day = (at = Date.now()) => {
  const t = new Date(at);
  return new Date(+t - t.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
export function ago(n: number, at = Date.now()) {
  let t = new Date(at);
  t.setDate(t.getDate() - n);
  return +t;
}
export const weekday = () => (new Date().getDay() + 6) % 7;
export const week = (n = 0) => day(ago(weekday() + 7 * n));
export const nice = (
  t: number,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) => new Date(t).toLocaleDateString("es-ES", options).replaceAll(".", "");
export const clock = (sec: number) =>
  [
    ...(sec >= 3600 ? [Math.floor(sec / 3600)] : []),
    Math.floor(sec / 60) % 60,
    Math.floor(sec % 60),
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
export type SetRow = { kg: string; reps: string; done: boolean };
export type Exercise = { name: string; group: string; sets: SetRow[] };
export type Routine = {
  id: string;
  name: string;
  pic: number;
  items: Exercise[];
  folder?: string;
};
export type Session = Routine & {
  start: number;
  end?: number;
  seconds?: number;
  rest?: number;
  paused?: number;
  pauseTime?: number;
};
export const row = (kg = "", reps = ""): SetRow => ({ kg, reps, done: false });
export const vol = (s: Session) =>
  s.items
    .flatMap((e) => e.sets)
    .reduce((a, r) => a + (r.done ? Number(r.kg) * Number(r.reps) : 0), 0);
export const sum = (ss: Session[]) => ss.reduce((a, s) => a + vol(s), 0);
export const catalog = Object.entries(groups).flatMap(([group, arr]) =>
  arr.map((name) => ({ name, group })),
);
export const exercise = (e: any, count = 3): Exercise => ({
  ...e,
  sets: Array.from({ length: count }, () => row()),
});
const base = (name, pic, ids): Routine => ({
  name,
  pic,
  id: id(),
  items: ids.map((i) => exercise(catalog[i], i === 0 ? 4 : 3)),
});
export const routines = () => [
  base("Empuje A", 0, [0, 1, 28, 29, 39, 40]),
  base("Tirón A", 2, [10, 9, 8, 31, 34, 35]),
  base("Pierna A", 1, [16, 17, 18, 19, 20, 21]),
];
export type State = {
  name: string;
  goal: number;
  plan: string;
  history: Session[];
  routines: Routine[];
  active?: Session;
  rest: number;
  custom: { group: string; name: string }[];
  next?: string;
  demo?: boolean;
  theme?: string;
  light?: boolean;
  schedule?: Record<string, string>;
  focus?: boolean;
};
export function fresh(name = "Atleta"): State {
  return {
    name,
    goal: 4,
    plan: "Free",
    routines: routines(),
    history: [],
    custom: [],
    rest: 90,
    schedule: {},
  };
}
export function sample() {
  const st = fresh("Usuario");
  st.demo = true;
  for (let n = 0; n < 12; n++) {
    let days = n
      ? [5, 4, 2, 0].slice(0, [4, 3, 4, 3, 4, 3, 2, 3, 2, 3, 3, 2][n])
      : [weekday() - 1, weekday() - 3, weekday() - 5].filter((x) => x >= 0);
    if (!n && !days.length) days = [0];
    days.forEach((v, i) => {
      let r = structuredClone(st.routines[(1 + i + n) % 3]);
      let end = ago(weekday() - v + n * 7);
      let seconds = 60 * [54, 62, 47, 58][i];
      r.items.forEach((ex, j) =>
        ex.sets.forEach((s, k) => {
          s.kg = String(
            Math.max(
              5,
              [60, 45, 32.5, 15, 25, 20][j] -
                Math.floor(n / 3) * 2.5 +
                (r.pic === 1 ? 10 : 0),
            ),
          );
          s.reps = String(
            10 - k + (j % 2) + (n === 0 ? 1 : n === 1 ? -1 : n === 2 ? -2 : 0),
          );
          s.done = true;
        }),
      );
      st.history.push({
        ...r,
        id: id(),
        end,
        start: end - seconds * 1000,
        seconds,
      });
    });
  }
  return st;
}
export function validData(s: any) {
  const text = (t) => typeof t === "string" && t.length <= 150;
  const workout = (r) =>
    r &&
    text(r.name) &&
    text(r.id) &&
    Number.isInteger(r.pic) &&
    r.pic >= 0 &&
    r.pic <= 5 &&
    (!r.folder || text(r.folder)) &&
    Array.isArray(r.items) &&
    r.items.every(
      (e) =>
        text(e.name) &&
        typeof e.group === "string" &&
        Object.hasOwn(groups, e.group) &&
        Array.isArray(e.sets) &&
        e.sets.every(
          (x) =>
            typeof x.kg === "string" &&
            typeof x.reps === "string" &&
            typeof x.done === "boolean" &&
            (!x.done || (Number.isFinite(+x.kg) && Number.isFinite(+x.reps))),
        ),
    );
  return (
    !!s &&
    text(s.name) &&
    Number.isInteger(s.goal) &&
    s.goal > 0 &&
    s.goal <= 14 &&
    Number.isInteger(s.rest) &&
    s.rest >= 0 &&
    s.rest <= 1200 &&
    Array.isArray(s.routines) &&
    s.routines.every(workout) &&
    Array.isArray(s.history) &&
    s.history.every(
      (r) =>
        workout(r) && Number.isFinite(r.start) && Number.isFinite(r.seconds),
    ) &&
    Array.isArray(s.custom) &&
    s.custom.every((e) => text(e.name) && text(e.group)) &&
    (!s.active || (workout(s.active) && Number.isFinite(s.active.start))) &&
    (!s.theme || /^#[0-9a-f]{6}$/i.test(s.theme)) &&
    (!s.schedule || Object.values(s.schedule).every(text))
  );
}
