import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CalendarPlus,
  ChevronRight,
  ChevronLeft,
  CirclePlus,
  ListPlus,
  Pencil,
  Layers,
  Check,
  Activity,
  Play,
} from "lucide-react";
import {
  day,
  ago,
  fmt,
  nice,
  type Routine,
  type Session,
  type State,
  type SetRow,
} from "./data";
import { loadPlates, sizes } from "./plates";

type OpenSession = (s: Session) => void;
type ExerciseLog = { session: Session; sets: SetRow[]; best: SetRow };
function exerciseHistory(history: Session[], name: string): ExerciseLog[] {
  return history
    .flatMap((session) => {
      const sets = session.items
        .filter((ex) => ex.name === name)
        .flatMap((ex) => ex.sets.filter((s) => s.done));
      if (!sets.length) return [];
      const best = sets.reduce((a, b) =>
        +a.kg > +b.kg || (+a.kg === +b.kg && +a.reps >= +b.reps) ? a : b,
      );
      return [{ session, sets, best }];
    })
    .sort((a, b) => b.session.start - a.session.start);
}
const previous = (set: SetRow) =>
  +set.kg ? fmt(+set.kg) + " kg × " + set.reps : set.reps + " reps";

export function Lineup({
  routine,
  history,
  running,
  inspect,
  modify,
}: {
  routine?: Routine;
  history: Session[];
  running: boolean;
  inspect: (name: string) => void;
  modify: () => void;
}) {
  const logs = useMemo(() => {
    const map = new Map<string, ExerciseLog>();
    for (const s of history) {
      for (const ex of s.items) {
        if (!ex.sets.some((set) => set.done)) continue;
        const past = map.get(ex.name);
        if (!past || past.session.start < s.start)
          map.set(ex.name, exerciseHistory([s], ex.name)[0]);
      }
    }
    return map;
  }, [history]);
  const entries = routine?.items ?? [];
  const total = entries.reduce((a, e) => a + e.sets.length, 0);
  return (
    <section className="card lineup">
      <div className="row">
        <h3>{running ? "Sesión en curso" : "Plan de hoy"}</h3>
        <button className="link" onClick={modify}>
          {running ? (
            <>
              <Play />
              Continuar
            </>
          ) : routine ? (
            <>
              <Pencil />
              Editar
            </>
          ) : (
            <>
              <ListPlus />
              Crear
            </>
          )}
        </button>
      </div>
      {!entries.length ? (
        <div className="placeholder">
          <Layers />
          <p>Añade ejercicios para consultar tus últimas series aquí.</p>
          <button className="soft" onClick={modify}>
            {running ? "Ir a la sesión" : "Preparar rutina"}
          </button>
        </div>
      ) : (
        <>
          <div className="line-head">
            <span>{total} series</span>
            <span>{running ? "Completadas" : "Última vez · mejor serie"}</span>
          </div>
          <div className="ex-list">
            {entries.map((ex, i) => {
              const last = logs.get(ex.name);
              const done = ex.sets.filter((s) => s.done).length;
              return (
                <button
                  key={i}
                  onClick={() => inspect(ex.name)}
                  title={"Ver historial de " + ex.name}
                  className="ex-row"
                >
                  <span className="ex-num">
                    {running && done === ex.sets.length ? (
                      <Check size={13} />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="ex-name">{ex.name}</span>
                  <span className="ex-load">
                    {running
                      ? done + " / " + ex.sets.length
                      : last
                        ? previous(last.best)
                        : ex.sets.length + " series"}
                  </span>
                  <ChevronRight size={14} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export function Logbook({
  name,
  history,
  openSession,
}: {
  name: string;
  history: Session[];
  openSession: OpenSession;
}) {
  const records = useMemo(
    () => exerciseHistory(history, name),
    [history, name],
  );
  const peak = Math.max(0, ...records.map((r) => +r.best.kg));
  return (
    <>
      <h2>{name}</h2>
      {!records.length ? (
        <p>
          Cuando completes tu primera serie de este ejercicio y guardes la
          sesión, verás aquí las cargas y repeticiones.
        </p>
      ) : (
        <>
          <div className="log-stats">
            <div>
              <small>Sesiones</small>
              <strong>{records.length}</strong>
            </div>
            <div>
              <small>Última vez</small>
              <strong>{nice(records[0].session.start)}</strong>
            </div>
            <div>
              <small>{peak ? "Mayor carga" : "Más reps"}</small>
              <strong>
                {peak
                  ? fmt(peak) + " kg"
                  : Math.max(...records.map((r) => +r.best.reps))}
              </strong>
            </div>
          </div>
          <p>
            Series completadas, de la más reciente a la más antigua. Pulsa una
            fecha para abrir el entrenamiento.
          </p>
          {records.map(({ session, sets }) => (
            <button
              className="log-entry"
              key={session.id}
              onClick={() => openSession(session)}
            >
              <span className="row">
                <b>
                  {nice(session.start, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {session.name}
                </b>
                <ChevronRight size={16} />
              </span>
              <span className="past-sets">
                {sets.map((s, i) => (
                  <span key={i}>{previous(s)}</span>
                ))}
              </span>
            </button>
          ))}
        </>
      )}
    </>
  );
}
const shades = [
  "#9970fd",
  "#50d5b6",
  "#739cf9",
  "#f4ac70",
  "#dc86cc",
  "#55c4ef",
  "#d1d56d",
];
export function MuscleShare({
  history,
  openSession,
  today,
}: {
  history: Session[];
  openSession: OpenSession;
  today: string;
}) {
  const [period, choose] = useState(7);
  const [choice, select] = useState("");
  const rows = useMemo(() => {
    const start = day(ago(period - 1));
    const groups = new Map<
      string,
      { name: string; sets: number; session: Session }
    >();
    for (const session of history) {
      const date = day(session.start);
      if (date < start || date > today) continue;
      for (const ex of session.items) {
        const n = ex.sets.filter((s) => s.done).length;
        if (!n) continue;
        const g = groups.get(ex.group) ?? { name: ex.group, sets: 0, session };
        g.sets += n;
        if (g.session.start < session.start) g.session = session;
        groups.set(ex.group, g);
      }
    }
    return [...groups.values()].sort(
      (a, b) => b.sets - a.sets || a.name.localeCompare(b.name),
    );
  }, [history, period, today]);
  const total = rows.reduce((n, r) => n + r.sets, 0);
  const selected = rows.find((r) => r.name === choice);
  let offset = 0;
  return (
    <section className="card distribution">
      <div className="row">
        <h3>Series por músculo</h3>
        <select
          aria-label="Periodo muscular"
          value={period}
          onChange={(e) => {
            choose(+e.target.value);
            select("");
          }}
        >
          {[7, 14, 28].map((n) => (
            <option key={n} value={n}>
              {n} días
            </option>
          ))}
        </select>
      </div>
      <div className="ring-grid">
        <div className="ring" key={period}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle
              cx="60"
              cy="60"
              r="52"
              stroke="var(--surf2)"
              strokeWidth="13"
              fill="none"
            />
            {rows.map(({ name, sets }, i) => {
              const pct = (100 * sets) / total;
              const rotation = offset * 3.6 - 90;
              offset += pct;
              const gap = rows.length === 1 ? 0 : Math.min(0.95, pct * 0.15);
              return (
                <circle
                  key={name}
                  transform={"rotate(" + rotation + " 60 60)"}
                  pathLength="100"
                  strokeDasharray={String(pct - gap) + " 100"}
                  r="52"
                  cx="60"
                  cy="60"
                  strokeWidth={selected?.name === name ? 15 : 12}
                  fill="none"
                  stroke={shades[i]}
                  opacity={selected && selected.name !== name ? 0.22 : 1}
                  onClick={() => select(choice === name ? "" : name)}
                />
              );
            })}
          </svg>
          <div>
            <strong>
              {selected
                ? Math.round((selected.sets / total) * 100) + "%"
                : fmt(total)}
            </strong>
            <small>{selected?.name || "series"}</small>
          </div>
        </div>
        {total ? (
          <div className="ring-list">
            {rows.map((r, i) => (
              <button
                key={r.name}
                aria-pressed={selected?.name === r.name}
                onClick={() => select(choice === r.name ? "" : r.name)}
              >
                <span style={{ background: shades[i] }} />
                {r.name}
                <b>{r.sets}</b>
              </button>
            ))}
          </div>
        ) : (
          <p>Aquí verás cómo se reparten las series que marques al entrenar.</p>
        )}
      </div>
      {selected ? (
        <button
          className="link ring-footer"
          onClick={() => openSession(selected.session)}
        >
          Última sesión de {selected.name.toLowerCase()} ·{" "}
          {nice(selected.session.start)} <ArrowRight />
        </button>
      ) : (
        <div className="ring-footer">
          <Activity size={16} />
          {total
            ? "Elige un grupo para ver su porcentaje"
            : "Sin series en este periodo"}
        </div>
      )}
    </section>
  );
}
export function Tools({ running, onFree, onNew, onWeek, onCalc }) {
  const tools = [
    {
      Icon: running ? Play : CirclePlus,
      title: running ? "Continuar sesión" : "Sesión libre",
      fn: onFree,
    },
    { Icon: CalendarPlus, title: "Planificar semana", fn: onWeek },
    { Icon: Calculator, title: "Calculadora de discos", fn: onCalc },
    { Icon: ListPlus, title: "Crear rutina", fn: onNew },
  ];
  return (
    <section className="toolrail" aria-label="Accesos rápidos">
      {tools.map(({ Icon, title, fn }) => (
        <button key={title} onClick={fn}>
          <span>
            <Icon size={19} />
          </span>
          {title}
          <ArrowUpRight size={16} />
        </button>
      ))}
    </section>
  );
}

export function Planner({
  data,
  save,
}: {
  data: State;
  save: (schedule: Record<string, string>) => void;
}) {
  const [draft, set] = useState(() => ({ ...data.schedule }));
  const [base] = useState(Date.now);
  return (
    <>
      <h2>Planificar semana</h2>
      <p>
        Elige una rutina para cada uno de los próximos siete días. Puedes dejar
        días sin asignar.
      </p>
      <div className="plan-list">
        {Array.from({ length: 7 }, (_, i) => {
          const date = ago(-i, base);
          const key = day(date);
          return (
            <label key={key}>
              <span>
                <b>{i === 0 ? "Hoy" : nice(date, { weekday: "long" })}</b>
                <small>{nice(date)}</small>
              </span>
              <select
                value={draft[key] || ""}
                onChange={(e) => {
                  const next = { ...draft };
                  if (e.target.value) next[key] = e.target.value;
                  else delete next[key];
                  set(next);
                }}
              >
                <option value="">Sin asignar</option>
                {data.routines.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
      </div>
      <button className="btn" onClick={() => save(draft)}>
        <Check />
        Guardar semana
      </button>
    </>
  );
}

export function PlateCalculator() {
  const [target, setTarget] = useState("60");
  const [bar, setBar] = useState(20);
  const [allowed, change] = useState<number[]>(() => [...sizes]);
  const kg = /^\d{1,3}([.,]\d{1,2})?$/.test(target)
    ? Number(target.replace(",", "."))
    : NaN;
  const result = loadPlates(kg, bar, allowed);
  return (
    <>
      <h2>Calculadora de discos</h2>
      <div className="calc-fields">
        <label>
          Peso total (kg)
          <input
            aria-label="Peso total en kg"
            value={target}
            inputMode="decimal"
            maxLength={6}
            onChange={(e) => setTarget(e.target.value)}
          />
        </label>
        <label>
          Barra (kg)
          <select
            aria-label="Peso de la barra"
            value={bar}
            onChange={(e) => setBar(+e.target.value)}
          >
            {[20, 15, 10, 7.5, 5, 0].map((n) => (
              <option key={n} value={n}>
                {fmt(n)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        Selecciona los discos disponibles en kg. El cálculo supone que tienes
        suficientes pares de cada peso.
      </p>
      <div className="plate-choices">
        {sizes.map((n) => (
          <button
            key={n}
            aria-pressed={allowed.includes(n)}
            onClick={() =>
              change(
                allowed.includes(n)
                  ? allowed.filter((k) => k !== n)
                  : [...allowed, n],
              )
            }
          >
            {fmt(n)}
          </button>
        ))}
      </div>
      <div className="plate-result" aria-live="polite">
        {!result ? (
          <p>Introduce un peso entre {fmt(bar)} y 600 kg, incluida la barra.</p>
        ) : (
          <>
            <div className="row">
              <b>{fmt(result.side)} kg por lado</b>
              <strong>{fmt(result.total)} kg en total</strong>
            </div>
            {!!result.plates.length && (
              <div className="plate-preview" aria-hidden="true">
                {[...result.plates].reverse().map(([n, count]) => (
                  <span
                    key={n}
                    style={{
                      height: 30 + 2 * n,
                      background: shades[sizes.indexOf(n)],
                    }}
                  >
                    {count > 1 ? count + "×" : ""}
                    {fmt(n)}
                  </span>
                ))}
                <div />
                {result.plates.map(([n, count]) => (
                  <span
                    key={n}
                    style={{
                      height: 30 + 2 * n,
                      background: shades[sizes.indexOf(n)],
                    }}
                  >
                    {count > 1 ? count + "×" : ""}
                    {fmt(n)}
                  </span>
                ))}
              </div>
            )}
            <div className="plate-list">
              {result.plates.length
                ? result.plates.map(([n, count]) => (
                    <b key={n}>
                      {count} × {fmt(n)} kg
                    </b>
                  ))
                : "Solo la barra"}
            </div>
            {kg !== result.total && (
              <p>
                Con estos discos faltan {fmt(kg - result.total)} kg. Se muestra
                la combinación más cercana por debajo del peso indicado.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}

export function SideMonth({
  data,
  openDay,
  today,
}: {
  data: State;
  openDay: (date: number) => void;
  today: string;
}) {
  const [offset, setOffset] = useState(0);
  const [year, month] = today.split("-").map(Number);
  const first = new Date(year, month - 1 + offset, 1, 12);
  const count = new Date(year, month + offset, 0).getDate();
  const completed = useMemo(
    () => new Set(data.history.map((session) => day(session.start))),
    [data.history],
  );
  return (
    <section className="side-month" aria-label="Calendario de entrenamientos">
      <div className="row">
        <button
          title="Ir al mes actual"
          className="month-label"
          onClick={() => setOffset(0)}
        >
          {nice(+first, { month: "long", year: "numeric" })}
        </button>
        <button title="Retroceder un mes" onClick={() => setOffset(offset - 1)}>
          <ChevronLeft size={16} />
        </button>
        <button title="Avanzar un mes" onClick={() => setOffset(offset + 1)}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="mini-days">
        {Array.from("LMXJVSD").map((label, i) => (
          <small key={i}>{label}</small>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const date = ago(-i, +first);
          const key = day(date);
          const planned = data.routines.find(
            (r) => r.id === data.schedule?.[key],
          );
          const done = completed.has(key);
          const label =
            nice(date, { day: "numeric", month: "long", year: "numeric" }) +
            (done ? " · Entrenado" : planned ? " · " + planned.name : "");
          return (
            <button
              key={key}
              style={!i ? { gridColumn: 1 + ((first.getDay() + 6) % 7) } : {}}
              title={label}
              aria-label={label}
              aria-current={key === today ? "date" : undefined}
              className={done ? "did" : planned ? "will" : ""}
              onClick={() => openDay(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="month-key">
        <span>Entrenado</span>
        <span>Previsto</span>
      </div>
    </section>
  );
}
