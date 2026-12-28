import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
  CalendarDays,
  Flame,
  Check,
  ChartNoAxesColumn,
  ChevronDown,
  Timer,
  Dumbbell,
  Layers,
} from "lucide-react";
import {
  groups,
  day,
  ago,
  weekday,
  nice,
  fmt,
  vol,
  type Session,
} from "./data";
type Point = {
  t: number;
  kg: number;
  min: number;
  sets: number;
  entries: Session[];
};
type RecordRow = {
  name: string;
  group: string;
  kg: number;
  reps: number;
  session: Session;
};
type Props = {
  history: Session[];
  openDay: (time: number) => void;
  openSession: (s: Session) => void;
  today: string;
};
const metrics = [
  { key: "kg", name: "Volumen", unit: "kg", icon: Dumbbell },
  { key: "sets", name: "Series", unit: "series", icon: Layers },
  { key: "min", name: "Tiempo", unit: "min", icon: Timer },
] as const;
const labels = ["L", "M", "X", "J", "V", "S", "D"];
const empty = (t: number): Point => ({
  t,
  kg: 0,
  min: 0,
  sets: 0,
  entries: [],
});
function analyse(data: Session[]) {
  const days = new Map<string, Point>(),
    records = new Map<string, RecordRow>();
  for (const s of data) {
    const k = day(s.start);
    const d = days.get(k) ?? empty(s.start);
    d.kg += vol(s);
    d.min += (s.seconds || 0) / 60;
    d.entries.push(s);
    for (const ex of s.items) {
      for (const set of ex.sets) {
        if (!set.done) continue;
        d.sets++;
        const last = records.get(ex.name),
          kg = +set.kg,
          reps = +set.reps;
        if (
          !last ||
          kg > last.kg ||
          (kg === last.kg &&
            (reps > last.reps ||
              (reps === last.reps && s.start < last.session.start)))
        ) {
          records.set(ex.name, {
            name: ex.name,
            group: ex.group,
            kg,
            reps,
            session: s,
          });
        }
      }
    }
    days.set(k, d);
  }
  return {
    days,
    records: [...records.values()].sort(
      (a, b) => b.session.start - a.session.start || b.kg - a.kg,
    ),
  };
}
const label = (t: number) =>
  nice(t, { weekday: "long", day: "numeric", month: "long" });
function titleDate(t: number) {
  let d = label(t);
  return d[0].toUpperCase() + d.slice(1);
}
function value(n: number, unit: string) {
  return unit === "min" ? fmt(Math.ceil(n - 1e-8)) : fmt(n);
}
function pickIndex(data: Point[]) {
  for (let i = data.length - 1; i >= 0; i--)
    if (data[i].entries.length) return i;
  return data.length - 1;
}
export function Insights({ history, openDay, openSession, today }: Props) {
  const { days, records } = useMemo(() => analyse(history), [history]);
  const [period, range] = useState(7),
    [interval, slide] = useState(0),
    [metric, change] = useState(0),
    [picked, select] = useState(-1),
    [hover, preview] = useState(-1),
    [more, expand] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("seen");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.04 },
    );
    root.current.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  const pick = (n: number) => {
    let t = ago(n);
    return days.get(day(t)) ?? empty(t);
  };
  const data = Array.from({ length: period }, (_, i) =>
    pick(interval * period + period - i - 1),
  );
  const { key, unit } = metrics[metric],
    max = Math.max(1, ...data.map((d) => d[key]));
  const selected = hover >= 0 ? hover : picked >= 0 ? picked : pickIndex(data);
  const d = data[selected] ?? data.at(-1),
    total = data.reduce((a, r) => a + r[key], 0);
  const move = (n: number) => {
    slide(Math.max(0, n));
    preview(-1);
    select(-1);
  };
  const weeks = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 7 }, (_, j) => {
      const n = weekday() + (11 - i) * 7 - j;
      return n < 0 ? null : pick(n);
    }),
  );
  const count = weeks.flat().filter((p) => p?.entries.length).length;
  const strongest = Math.max(1, ...weeks.flat().map((p) => p?.sets || 0));
  const [heat, setHeat] = useState<Point>(null);
  const top = useMemo(() => {
    const names = new Set<string>();
    const distinct = records.filter((r) => {
      if (names.has(r.group)) return false;
      names.add(r.group);
      return true;
    });
    return [...distinct, ...records.filter((r) => !distinct.includes(r))];
  }, [records]);
  return (
    <div id="actividad" ref={root}>
      <div className="row line">
        <h3>Tu actividad</h3>
        <button className="link" onClick={() => openDay(Date.now())}>
          Abrir calendario <CalendarDays />
        </button>
      </div>
      <div className="dash insights">
        <section className="card daily reveal" aria-label="Actividad por días">
          <div className="row">
            <h3>Actividad diaria</h3>
            <select
              aria-label="Periodo diario"
              value={period}
              onChange={(e) => {
                range(+e.target.value);
                move(0);
              }}
            >
              {[7, 14, 28].map((n) => (
                <option key={n} value={n}>
                  {n} días
                </option>
              ))}
            </select>
          </div>
          <div className="activity-tabs">
            {metrics.map(({ name, icon: Icon }, i) => (
              <button
                key={name}
                onClick={() => change(i)}
                aria-pressed={metric === i}
              >
                <Icon size={15} />
                {name}
              </button>
            ))}
          </div>
          <div className="row summary-line">
            <div className="amount" key={key + interval + period}>
              {value(total, unit)} <small>{unit}</small>
            </div>
            <div className="range">
              <button
                aria-label="Periodo anterior"
                onClick={() => move(interval + 1)}
              >
                <ChevronLeft />
              </button>
              <small>
                {nice(data[0].t)} – {nice(data.at(-1).t)}
              </small>
              <button
                aria-label="Periodo siguiente"
                disabled={!interval}
                onClick={() => move(interval - 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <div
            className={"dailybars len" + period}
            onPointerLeave={() => preview(-1)}
          >
            {data.map((p, i) => {
              let t = new Date(p.t);
              return (
                <button
                  key={day(p.t)}
                  className={p.entries.length ? "trained" : ""}
                  aria-label={
                    label(p.t) + " · " + value(p[key], unit) + " " + unit
                  }
                  aria-pressed={i === selected}
                  onPointerEnter={(ev) => {
                    if (ev.pointerType === "mouse") preview(i);
                  }}
                  onFocus={() => select(i)}
                  onClick={() => {
                    preview(-1);
                    select(i);
                  }}
                >
                  <span className="track">
                    <span
                      className="col"
                      style={{
                        height:
                          Math.max(
                            p.entries.length ? 5 : 3,
                            (100 * p[key]) / max,
                          ) + "%",
                        animationDelay: i * 12 + "ms",
                      }}
                    />
                  </span>
                  <small>
                    {period === 7
                      ? labels[(t.getDay() + 6) % 7]
                      : period === 14 || i % 4 === 0 || i === period - 1
                        ? t.getDate()
                        : ""}
                  </small>
                </button>
              );
            })}
          </div>
          <button
            className="dayinfo"
            onClick={() =>
              d.entries.length === 1 ? openSession(d.entries[0]) : openDay(d.t)
            }
          >
            <span>
              <b>{titleDate(d.t)}</b>
              <small>
                {d.entries.length === 0
                  ? "Sin entrenamientos"
                  : d.entries.length === 1
                    ? d.entries[0].name
                    : d.entries.length + " entrenamientos"}
              </small>
            </span>
            <b key={key + day(d.t)}>
              {value(d[key], unit)} {unit}
            </b>
            <ChevronRight size={17} />
          </button>
        </section>
        <section className="card consistency reveal">
          <div className="row">
            <h3>Constancia</h3>
            <small>12 semanas</small>
          </div>
          <div className="heat-summary">
            <span>
              <Flame size={22} />
            </span>
            <div>
              <strong>
                {count} {count === 1 ? "día activo" : "días activos"}
              </strong>
              <small>De {nice(weeks[0][0].t)} a hoy</small>
            </div>
          </div>
          <div className="heat" onPointerLeave={() => setHeat(null)}>
            {labels.map((l, i) => (
              <small key={i} style={{ gridRow: i + 1, gridColumn: 1 }}>
                {i % 2 === 0 ? l : ""}
              </small>
            ))}
            {weeks.map((week, w) =>
              week.map((p, j) =>
                p ? (
                  <button
                    key={day(p.t)}
                    aria-label={label(p.t) + " · " + p.sets + " series"}
                    data-level={
                      p.sets
                        ? Math.max(1, Math.floor((4 * p.sets) / strongest))
                        : 0
                    }
                    style={{ gridColumn: w + 2, gridRow: j + 1 }}
                    onFocus={() => setHeat(p)}
                    onBlur={() => setHeat(null)}
                    onPointerEnter={() => setHeat(p)}
                    onClick={() => openDay(p.t)}
                  />
                ) : null,
              ),
            )}
          </div>
          <div className="legend">
            {heat ? (
              <span>
                {nice(heat.t)} · {heat.sets} series
              </span>
            ) : (
              <>
                <span>Menos series</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <i key={level} data-level={level} />
                ))}
                <span>Más</span>
              </>
            )}
          </div>
        </section>
      </div>
      <SplitGrid days={days} openDay={openDay} openSession={openSession} />
      <div className="row line">
        <h3>Mejores marcas</h3>
        {top.length > 3 && (
          <button
            className="link"
            onClick={() => expand(!more)}
            aria-expanded={more}
          >
            {more ? "Ver menos" : "Ver las " + top.length}
            <ChevronDown style={{ transform: more ? "rotate(180deg)" : "" }} />
          </button>
        )}
      </div>
      {top.length ? (
        <div className="grid medals reveal">
          {top.slice(0, more ? top.length : 3).map((r, i) => (
            <button
              key={r.name}
              className="card medal"
              onClick={() => openSession(r.session)}
            >
              <div className="row">
                <span className="medal-label">
                  <Trophy size={17} />
                  {r.group}
                </span>
                <small>{nice(r.session.start)}</small>
              </div>
              <h3>{r.name}</h3>
              <div className="row">
                <div>
                  <strong>
                    {r.kg > 0 ? fmt(r.kg) + " kg" : r.reps + " reps"}
                  </strong>
                  {r.kg > 0 && <small> × {r.reps} reps</small>}
                </div>
                <ArrowRight size={18} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <section className="card empty-records">
          <Trophy />
          <p>
            Completa tu primera serie y guarda el entrenamiento para ver aquí
            tus marcas.
          </p>
        </section>
      )}
    </div>
  );
}

function SplitGrid({
  days,
  openSession,
  openDay,
}: {
  days: Map<string, Point>;
  openSession: Props["openSession"];
  openDay: Props["openDay"];
}) {
  const narrow = matchMedia("(max-width:755px)");
  const [size, resize] = useState(narrow.matches ? 7 : 14);
  const [back, shift] = useState(0);
  const [picked, select] = useState<{ group: string; date: string }>(null);
  useEffect(() => {
    const fit = () => {
      resize(narrow.matches ? 7 : 14);
      select(null);
    };
    narrow.addEventListener("change", fit);
    return () => narrow.removeEventListener("change", fit);
  }, []);
  const cols = Array.from({ length: size }, (_, i) => {
    let time = ago(back + size - i - 1);
    return { t: time, entries: days.get(day(time))?.entries || [] };
  });
  const counts = Object.keys(groups).map((g) => {
    const cells = cols.map(({ entries, t }) => {
      const moves = entries.flatMap((s) =>
        s.items
          .filter((e) => e.group === g)
          .map((e) => ({
            name: e.name,
            session: s,
            sets: e.sets.filter((r) => r.done).length,
          })),
      );
      return { t, moves, sets: moves.reduce((a, e) => a + e.sets, 0) };
    });
    return { g, cells, total: cells.reduce((a, b) => a + b.sets, 0) };
  });
  const max = Math.max(1, ...counts.map((c) => c.total));
  const selected = counts
    .find((x) => x.g === picked?.group)
    ?.cells.find((c) => day(c.t) === picked.date);
  const move = (n: number) => {
    shift(Math.max(0, n));
    select(null);
  };
  return (
    <section className="card split reveal">
      <div className="row">
        <div>
          <h3>Trabajo por grupo muscular</h3>
          <small>
            Series completadas · {nice(cols[0].t)} – {nice(cols.at(-1).t)}
          </small>
        </div>
        <div className="range">
          <button
            aria-label="Ver días anteriores"
            onClick={() => move(back + size)}
          >
            <ChevronLeft />
          </button>
          <button
            className="jump"
            onClick={() => move(0)}
            disabled={back === 0}
          >
            Hoy
          </button>
          <button
            aria-label="Ver días posteriores"
            onClick={() => move(back - size)}
            disabled={!back}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div
        className="split-body"
        style={{ "--n": size } as React.CSSProperties}
      >
        <span>Grupo</span>
        {cols.map(({ t }, i) => (
          <button
            className={"col-date " + (day(t) === day() ? "current" : "")}
            key={i}
            onClick={() => openDay(t)}
            aria-label={"Ver " + label(t)}
          >
            <small>{labels[(new Date(t).getDay() + 6) % 7]}</small>
            {new Date(t).getDate()}
          </button>
        ))}
        <span>Total</span>
        {counts.map(({ g, cells, total }) => (
          <React.Fragment key={g}>
            <div className="group-name">
              {g}
              <div className="bar">
                <div style={{ width: (100 * total) / max + "%" }} />
              </div>
            </div>
            {cells.map(({ sets, t }, j) => (
              <button
                className="muscle"
                data-level={
                  sets === 0
                    ? 0
                    : sets < 4
                      ? 1
                      : sets < 7
                        ? 2
                        : sets < 10
                          ? 3
                          : 4
                }
                key={day(t)}
                onClick={() =>
                  select(
                    picked?.group === g && picked.date === day(t)
                      ? null
                      : { group: g, date: day(t) },
                  )
                }
                aria-pressed={picked?.group === g && picked?.date === day(t)}
                aria-label={g + " · " + label(t) + " · " + sets + " series"}
              >
                {sets || "·"}
              </button>
            ))}
            <b>{total}</b>
          </React.Fragment>
        ))}
      </div>
      {selected ? (
        <div className="split-detail" key={picked.group + picked.date}>
          <div className="row">
            <b>
              {picked.group} · {nice(selected.t)}
            </b>
            <button className="link" onClick={() => openDay(selected.t)}>
              Ver día <ArrowRight />
            </button>
          </div>
          {selected.moves.length ? (
            selected.moves.map((e, i) => (
              <button
                className="search-item"
                key={i}
                onClick={() => openSession(e.session)}
              >
                <span>{e.name}</span>
                <small>
                  {e.sets} {e.sets === 1 ? "serie" : "series"}
                </small>
                <ChevronRight size={15} />
              </button>
            ))
          ) : (
            <p>Sin series registradas para este grupo.</p>
          )}
        </div>
      ) : (
        <small>
          Selecciona una casilla para consultar los ejercicios de ese día.
        </small>
      )}
    </section>
  );
}
