"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";

const levels = [
  { label: "Menor", scale: 0.9 },
  { label: "Padrão", scale: 1 },
  { label: "Maior", scale: 1.15 },
  { label: "Extra grande", scale: 1.3 },
] as const;
const storageKey = "compasso:text-size";
const TextSizeContext = createContext({
  level: 1,
  change: (_level: number) => {},
});

export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [level, setLevel] = useState(1);
  function apply(next: number) {
    const valid =
      Number.isInteger(next) && next >= 0 && next < levels.length ? next : 1;
    setLevel(valid);
    document.documentElement.style.fontSize = `${levels[valid].scale * 100}%`;
  }
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) apply(Number(saved));
    } catch {
      /* Preferences work without storage. */
    }
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null)
        apply(event.newValue === null ? 1 : Number(event.newValue));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function change(next: number) {
    apply(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch {
      /* Keep the current session preference. */
    }
  }
  return (
    <TextSizeContext.Provider value={{ level, change }}>
      {children}
    </TextSizeContext.Provider>
  );
}

export function TextSizeControl() {
  const { level, change } = useContext(TextSizeContext);
  const id = useId();
  return (
    <details
      className="text-size-control"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Ajustar tamanho da fonte" title="Tamanho da fonte">
        <span aria-hidden="true">A</span>
      </summary>
      <div className="text-size-popover">
        <label htmlFor={id}>Tamanho da fonte</label>
        <output htmlFor={id}>{levels[level].label}</output>
        <div className="text-size-slider">
          <span aria-hidden="true">A</span>
          <input
            id={id}
            type="range"
            min="0"
            max="3"
            step="1"
            value={level}
            aria-valuetext={levels[level].label}
            onChange={(event) => change(Number(event.target.value))}
          />
          <span aria-hidden="true">A</span>
        </div>
        <div className="text-size-stops" aria-hidden="true">
          {levels.map((item, index) => (
            <span
              key={item.label}
              className={level === index ? "selected" : ""}
            />
          ))}
        </div>
        <button type="button" onClick={() => change(1)}>
          Restaurar padrão
        </button>
      </div>
    </details>
  );
}
