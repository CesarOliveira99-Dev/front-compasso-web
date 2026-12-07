"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";

/** Keep native touch/keyboard scrolling; cues reflect the actual content edges. */
export function ScrollRegion({
  children,
  className = "table-scroll",
  label = "Tabela",
  vertical = false,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
  vertical?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({
    left: false,
    right: false,
    below: false,
    above: false,
  });
  function measure() {
    const node = ref.current;
    if (!node) return;
    const next = {
      left: node.scrollLeft > 2,
      right: node.scrollWidth - node.clientWidth - node.scrollLeft > 2,
      above: node.scrollTop > 2,
      below: node.scrollHeight - node.clientHeight - node.scrollTop > 2,
    };
    setEdges((previous) =>
      previous.left === next.left &&
      previous.right === next.right &&
      previous.above === next.above &&
      previous.below === next.below
        ? previous
        : next,
    );
  }
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    for (const child of node.children) observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, [children]);
  function move(direction: number) {
    const node = ref.current;
    if (node)
      node.scrollBy({
        left: direction * node.clientWidth * 0.75,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  }
  const horizontal = edges.left || edges.right;
  return (
    <div
      className={`scroll-region ${vertical ? "scroll-region-vertical" : ""}`}
    >
      <div
        className={`scroll-region-frame ${edges.left ? "more-left" : ""} ${edges.right ? "more-right" : ""} ${edges.above ? "more-above" : ""} ${edges.below ? "more-below" : ""}`}
      >
        <div
          ref={ref}
          className={className}
          role="region"
          aria-label={label}
          tabIndex={0}
          onScroll={measure}
        >
          {children}
        </div>
      </div>
      {(horizontal || edges.below || edges.above) && (
        <div className="scroll-region-cues">
          {horizontal && (
            <>
              <button
                type="button"
                aria-label={`Rolar ${label.toLowerCase()} para a esquerda`}
                disabled={!edges.left}
                onClick={() => move(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <span>
                {!edges.right
                  ? "Fim da rolagem lateral"
                  : edges.left
                    ? "Deslize para os lados"
                    : "Deslize para ver mais"}
              </span>
              <button
                type="button"
                aria-label={`Rolar ${label.toLowerCase()} para a direita`}
                disabled={!edges.right}
                onClick={() => move(1)}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}
          {!horizontal && (
            <span>
              {edges.below ? (
                <>
                  <ChevronDown size={15} />{" "}
                  {vertical ? "Mais opções abaixo" : "Mais horários abaixo"}
                </>
              ) : vertical ? (
                "Fim do menu"
              ) : (
                "Fim dos horários"
              )}
            </span>
          )}
          {horizontal && (edges.below || edges.above) && (
            <small className="scroll-region-vertical-cue">
              {edges.below ? "↕ Mais horários abaixo" : "Fim dos horários"}
            </small>
          )}
        </div>
      )}
    </div>
  );
}
