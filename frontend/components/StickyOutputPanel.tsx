"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/24/outline";

type Mode = "top" | "bottom" | "bottom-collapsible";

interface StickyOutputPanelProps {
  mode: Mode;
  children: ReactNode;
  compactSummary?: ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
  show?: boolean;
}

const TOP_OFFSET = "calc(var(--sidebar-top, var(--sticky-bar-height, 2.5rem)) + 110px)";

export function StickyOutputPanel({
  mode,
  children,
  compactSummary,
  defaultCollapsed = true,
  className = "",
  show = true,
}: StickyOutputPanelProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  // Line the fixed panel up with the page's content column (fixed 2026-11-29): spanning the whole
  // window, its edges slid under the open left navigation and AI Analyst sidebars and were cut off.
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  useEffect(() => {
    if (!show || mode === "top") return;
    const main = document.querySelector("#app-scroll main") as HTMLElement | null;
    if (!main) return;
    const measure = () => {
      const r = main.getBoundingClientRect();
      setBox(window.innerWidth < 768 ? null : { left: r.left, width: r.width });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(main);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [show, mode]);

  if (!show) return null;

  if (mode === "top") {
    return (
      <div
        className={`sticky z-20 ${className}`}
        style={{ top: TOP_OFFSET }}
      >
        {children}
      </div>
    );
  }

  const isCollapsible = mode === "bottom-collapsible";
  const showFull = !isCollapsible || !collapsed;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 px-2 sm:px-4 pb-2 sm:pb-4 pointer-events-none"
      style={box ? { left: box.left, right: "auto", width: box.width } : undefined}
    >
      <div className={`max-w-7xl mx-auto pointer-events-auto ${className}`}>
        <div className="bg-blue-50 border border-blue-200 rounded-xl shadow-lg">
          {isCollapsible && (
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="w-full flex items-center justify-between px-4 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 transition-colors rounded-t-xl"
              aria-expanded={!collapsed}
            >
              <div className="flex-1 text-left">{compactSummary}</div>
              {collapsed ? (
                <span className="flex items-center gap-1 shrink-0">
                  Expand <ChevronUpIcon className="w-3.5 h-3.5" />
                </span>
              ) : (
                <span className="flex items-center gap-1 shrink-0">
                  Collapse <ChevronDownIcon className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          )}
          {showFull && (
            <div className={isCollapsible ? "border-t border-blue-200 p-4" : "p-4"}>
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const STICKY_BOTTOM_RESERVE_CLASS = "pb-72 md:pb-64";
export const STICKY_BOTTOM_COLLAPSED_RESERVE_CLASS = "pb-14";
