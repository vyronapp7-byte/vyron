import { useEffect, useState } from "react";
import { Volume2, VolumeX, Play, AudioLines } from "lucide-react";
const pref = "vyron-motion-sound-v1";
const initial = {
  sound: true,
  nav: true,
  volume: 42,
  style: "Pulso",
  motion: true,
};
function restore() {
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem(pref) || "{}") };
  } catch {
    return initial;
  }
}
let settings: typeof initial = restore();
let audio: AudioContext, out: GainNode;
type Cue = "move" | "start" | "set" | "rest" | "finish";
function unlock() {
  if (!settings.sound || !settings.volume) return false;
  try {
    if (!audio || audio.state === "closed") {
      const Context = window.AudioContext || (window as any).webkitAudioContext;
      if (!Context) return false;
      audio = new Context();
      out = audio.createGain();
      out.connect(audio.destination);
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
    out.gain.value = (0.42 * settings.volume) / 100;
    return true;
  } catch {
    return false;
  }
}
export function readySound() {
  const prepare = () => {
    if (unlock()) stop();
  };
  const stop = () => {
    window.removeEventListener("pointerup", prepare);
    window.removeEventListener("keydown", prepare);
  };
  window.addEventListener("pointerup", prepare);
  window.addEventListener("keydown", prepare);
  return stop;
}
// Síntesis propia, sin muestras externas. Envolvente redondeada y caída de tono corta.
export function cue(event: Cue) {
  if ((event === "move" && !settings.nav) || !unlock()) return;
  const soft = settings.style === "Bruma";
  const t = audio.currentTime + 0.008;
  function strike(
    hz: number,
    delay: number,
    len: number,
    amp: number,
    slide = 1.02,
  ) {
    const at = t + delay,
      d = len * (soft ? 1.32 : 1),
      attack = soft ? 0.017 : 0.006;
    for (const [pitch, gain, tail] of [
      [1, 1, d],
      [2.005, soft ? 0.09 : 0.18, d * 0.58],
      [3.01, 0.04, d * 0.34],
    ]) {
      const tone = audio.createOscillator(),
        level = audio.createGain();
      const target = hz * pitch * (soft ? 1.12 : 1);
      tone.frequency.setValueAtTime(
        target * (soft ? 1 + (slide - 1) * 0.26 : slide),
        at,
      );
      tone.frequency.exponentialRampToValueAtTime(
        target,
        at + Math.min(0.055, tail * 0.65),
      );
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(
        amp * gain,
        at + Math.min(attack, tail * 0.25),
      );
      level.gain.exponentialRampToValueAtTime(0.00005, at + tail);
      tone.connect(level);
      level.connect(out);
      tone.onended = () => {
        tone.disconnect();
        level.disconnect();
      };
      tone.start(at);
      tone.stop(at + tail + 0.01);
    }
  }
  switch (event) {
    case "move":
      strike(294, 0, 0.088, 0.26, 1.3);
      break;
    case "start":
      strike(131, 0, 0.34, 0.65, 1.9);
      strike(294, 0.048, 0.29, 0.43);
      strike(440, 0.1, 0.33, 0.2);
      break;
    case "set":
      strike(124, 0, 0.205, 0.74, 2.4);
      strike(370, 0.025, 0.17, 0.34, 1.09);
      break;
    case "rest":
      strike(330, 0, 0.37, 0.71);
      strike(494, 0.19, 0.52, 0.65);
      strike(165, 0.19, 0.4, 0.36);
      break;
    case "finish":
      strike(147, 0, 0.48, 0.65, 1.4);
      strike(294, 0.03, 0.53, 0.51);
      strike(370, 0.12, 0.43, 0.42);
      strike(440, 0.185, 0.65, 0.38);
      break;
  }
}
function toggleMotion() {
  document.documentElement.classList.toggle("still", !settings.motion);
}
toggleMotion();
export function SoundSettings() {
  const [prefs, set] = useState(settings);
  const [demo, select] = useState<Cue>("set");
  function change(fields: Partial<typeof settings>) {
    settings = { ...settings, ...fields };
    set(settings);
    toggleMotion();
    if (out)
      out.gain.setTargetAtTime(
        settings.sound ? (0.42 * settings.volume) / 100 : 0,
        audio.currentTime,
        0.012,
      );
    try {
      localStorage.setItem(pref, JSON.stringify(settings));
    } catch {}
  }
  return (
    <section className="card sound">
      <AudioLines />
      <h3>Sonido y movimiento</h3>
      <p>Preferencias de este dispositivo</p>
      {(
        [
          ["motion", "Animaciones"],
          ["sound", "Sonidos de entrenamiento"],
          ["nav", "Sonido al navegar"],
        ] as const
      ).map(([field, text]) => (
        <button
          role="switch"
          key={field}
          className="switchrow"
          aria-checked={prefs[field] && (field !== "nav" || prefs.sound)}
          disabled={field === "nav" && !prefs.sound}
          onClick={() => {
            const on = !prefs[field];
            change({ [field]: on });
            if (on && field !== "motion") cue(field === "nav" ? "move" : "set");
          }}
        >
          {text}
          <span />
        </button>
      ))}
      <fieldset disabled={!prefs.sound}>
        <div className="range-volume">
          {prefs.sound && prefs.volume ? (
            <Volume2 size={17} />
          ) : (
            <VolumeX size={17} />
          )}
          <input
            type="range"
            min={0}
            max={100}
            aria-label="Volumen de avisos"
            value={prefs.volume}
            onChange={(e) => change({ volume: +e.target.value })}
            onPointerUp={() => cue("set")}
          />
          <small>{prefs.volume}%</small>
        </div>
        <div className="sound-themes">
          {["Pulso", "Bruma"].map((name) => (
            <button
              key={name}
              onClick={() => {
                change({ style: name });
                cue(demo);
              }}
              aria-pressed={name === prefs.style}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="sample-cue">
          <select
            aria-label="Aviso de prueba"
            value={demo}
            onChange={(e) => select(e.target.value as Cue)}
          >
            <option value="set">Serie completada</option>
            <option value="rest">Fin de descanso</option>
            <option value="start">Inicio de sesión</option>
            <option value="finish">Entrenamiento guardado</option>
          </select>
          <button
            title="Escuchar aviso"
            aria-label="Escuchar aviso"
            className="square"
            onClick={() => cue(demo)}
          >
            <Play size={16} />
          </button>
        </div>
      </fieldset>
    </section>
  );
}
