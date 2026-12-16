"use client";

import { Check, ChevronDown, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { parseAppearance, saveAppearance, type Appearance } from "@/lib/appearance";

const OPTIONS = [
  { value: "system", label: "端末に合わせる", Icon: Monitor },
  { value: "light", label: "ライト", Icon: Sun },
  { value: "dark", label: "ダーク", Icon: Moon },
] as const;

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getAppearance() {
  return parseAppearance(document.documentElement.getAttribute("data-theme"));
}

const getServerAppearance = (): Appearance => "system";

export default function AppearanceMenu() {
  const appearance = useSyncExternalStore(subscribe, getAppearance, getServerAppearance);
  const current = OPTIONS.find((option) => option.value === appearance) ?? OPTIONS[0];
  const [open, setOpen] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const menuId = useId();
  const triggerId = useId();
  const labelId = useId();
  const valueId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus({ preventScroll: true });

    function dismiss(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function close() {
    trigger.current?.focus();
    setOpen(false);
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {
      close();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button"));
    const index = items.findIndex((item) => item === document.activeElement);
    let next: number;
    switch (event.key) {
      case "ArrowDown": next = (index + 1) % items.length; break;
      case "ArrowUp": next = (index - 1 + items.length) % items.length; break;
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    items[next]?.focus();
  }

  return (
    <div className="border-t border-border-subtle">
      <div className="flex items-center justify-between gap-space-8 py-space-14">
        <span id={labelId} className="text-size-15 text-text-secondary">外観</span>
        <div ref={wrapper} className="relative"
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
          <button ref={trigger} id={triggerId} type="button" aria-haspopup="menu" aria-expanded={open}
            aria-controls={open ? menuId : undefined} aria-labelledby={`${labelId} ${valueId}`}
            onClick={() => setOpen(!open)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
              }
            }}
            className="flex h-11 items-center gap-space-8 rounded-radius-99 border border-border-strong bg-surface-card pr-space-12 pl-space-14 text-size-14 hover:bg-surface-row focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
            <current.Icon aria-hidden="true" size={20} className="shrink-0" />
            <span id={valueId}>{current.label}</span>
            <ChevronDown aria-hidden="true" size={16} className={`shrink-0 ${open ? "rotate-180" : ""}`} />
          </button>
          {open && (
            <div id={menuId} ref={menu} role="menu" aria-labelledby={triggerId} onKeyDown={handleMenuKey}
              className="absolute top-[calc(100%+6px)] right-0 z-10 flex w-[232px] max-w-[calc(100vw-74px)] flex-col gap-0.5 rounded-radius-16 border border-border-subtle bg-surface-menu p-space-8 shadow-[0_5px_16px_#120d0a30]">
              {OPTIONS.map(({ value, label, Icon }) => (
                <button key={value} type="button" role="menuitemradio" aria-checked={appearance === value} tabIndex={-1}
                  onClick={() => {
                    setSaveFailed(!saveAppearance(value));
                    close();
                  }}
                  className={`flex min-h-11 items-center gap-space-10 rounded-radius-10 px-space-10 text-left text-size-14 hover:bg-surface-selected focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${appearance === value ? "bg-accent-soft font-medium" : ""}`}>
                  <Icon aria-hidden="true" size={20} className="shrink-0" />
                  <span className="flex-1">{label}</span>
                  {appearance === value && <Check aria-hidden="true" size={20} className="shrink-0 text-accent" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {saveFailed && <p role="alert" className="pb-space-14 text-size-14 text-danger">外観を保存できませんでした。もう一度お試しください。</p>}
    </div>
  );
}
