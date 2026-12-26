"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import type { Option } from "@/lib/filters";

type FilterMenuProps = {
  /** What it filters by, such as "Employer" */
  label: string;
  /** The first choice, such as "Any employer" */
  anyLabel: string;
  /** Such as "Find an employer" */
  findLabel: string;
  /** Jobs left when this filter is off */
  anyCount: number;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
};

/** A short list is quicker to read than to search. */
const LONG_LIST = 10;

const MARGIN = 16;

/**
 * One filter and how many jobs each choice leads to. It opens under its button
 * on wide screens, and as a sheet from the bottom on phones.
 */
export const FilterMenu = ({
  label,
  anyLabel,
  anyCount,
  findLabel,
  options,
  value,
  onChange,
}: FilterMenuProps) => {
  const [open, setOpen] = useState(false);
  const [words, setWords] = useState("");
  const [active, setActive] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const isLong = options.length > LONG_LIST;
  const query = words.trim().toLowerCase();
  const all: Option[] = [
    { name: "", label: anyLabel, count: anyCount },
    ...options,
  ];
  const shown = query
    ? options.filter((option) => option.label.toLowerCase().includes(query))
    : all;
  const activeId = shown[active] ? `${id}-${active}` : undefined;

  const show = () => {
    const button = buttonRef.current;
    const dialog = dialogRef.current;
    if (!button || !dialog) return;
    setWords("");
    setActive(
      Math.max(
        0,
        all.findIndex((option) => option.name === value),
      ),
    );
    setOpen(true);
    dialog.showModal();

    // Under the button, but never past the right edge of the window.
    const { left, bottom } = button.getBoundingClientRect();
    const room =
      document.documentElement.clientWidth - dialog.offsetWidth - MARGIN;
    dialog.style.setProperty(
      "--left",
      `${Math.max(MARGIN, Math.min(left - MARGIN, room))}px`,
    );
    dialog.style.setProperty("--top", `${bottom + window.scrollY + 4}px`);
  };

  // The list only exists while it is open, so focus has to wait for it.
  useEffect(() => {
    if (!open) return;
    // A focused text box would cover half of a phone with its keyboard.
    const canType = window.matchMedia("(hover: hover)").matches;
    const target = canType && inputRef.current ? inputRef : listRef;
    target.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open || !activeId) return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [open, activeId]);

  const close = () => {
    dialogRef.current?.close();
    setOpen(false);
  };

  const choose = (name: string) => {
    close();
    buttonRef.current?.focus({ preventScroll: true });
    if (name !== value) onChange(name);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const last = shown.length - 1;
    const inList = event.target === listRef.current;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      ...(inList && { Home: 0, End: last }),
    };

    if (event.key in moves) {
      event.preventDefault();
      setActive(Math.max(0, moves[event.key]));
    } else if (
      (event.key === "Enter" && !event.nativeEvent.isComposing) ||
      (event.key === " " && inList)
    ) {
      if (event.target !== inputRef.current && !inList) return;
      event.preventDefault();
      if (shown[active]) choose(shown[active].name);
    }
  };

  const handleOutsideClick = (event: MouseEvent) => {
    if (event.target === dialogRef.current) close();
  };

  const chosen = options.find((option) => option.name === value);

  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`menu h-11 cursor-pointer truncate pr-5 text-left underline-offset-6 hover:underline md:max-w-52 ${
          chosen ? "min-w-0" : "shrink-0"
        }`}
        onClick={show}
        ref={buttonRef}
        type="button"
      >
        {chosen ? (
          <>
            <span className="sr-only">{label}: </span>
            <span className="font-semibold">{chosen.label}</span>
          </>
        ) : (
          label
        )}
      </button>

      <dialog
        aria-label={label}
        className="sheet"
        onClick={handleOutsideClick}
        // This can arrive late, after the list was opened again.
        onClose={() => setOpen(dialogRef.current?.open ?? false)}
        onKeyDown={handleKeyDown}
        ref={dialogRef}
      >
        {open && (
          <div
            className={`flex max-h-[80dvh] flex-col md:max-h-[26rem] ${isLong ? "h-[80dvh] md:h-auto" : ""}`}
          >
            <div className="flex items-center justify-between pt-3 pl-4 md:hidden">
              <p className="text-xl font-semibold tracking-tight">{label}</p>
              <button
                className="h-11 cursor-pointer px-4 font-medium underline underline-offset-3"
                onClick={close}
                type="button"
              >
                Close
              </button>
            </div>

            {isLong && (
              <input
                aria-activedescendant={activeId}
                aria-autocomplete="list"
                aria-controls={`${id}-list`}
                aria-expanded="true"
                aria-label={findLabel}
                autoComplete="off"
                autoCorrect="off"
                className="mx-4 h-12 shrink-0 border-b border-(--ink) bg-transparent text-base outline-none placeholder:text-(--muted) focus:border-(--focus) focus:shadow-[0_1px_0_var(--focus)]"
                onChange={(event) => {
                  setWords(event.target.value);
                  setActive(0);
                }}
                placeholder={findLabel}
                ref={inputRef}
                role="combobox"
                spellCheck={false}
                type="text"
                value={words}
              />
            )}

            <div
              aria-activedescendant={activeId}
              aria-label={label}
              className="min-h-0 overflow-y-auto overscroll-contain py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] outline-none"
              id={`${id}-list`}
              ref={listRef}
              role="listbox"
              tabIndex={isLong ? -1 : 0}
            >
              {shown.map((option, index) => (
                // biome-ignore lint/a11y/useKeyWithClickEvents: the dialog handles keys
                <div
                  aria-selected={option.name === value}
                  className={`flex min-h-12 cursor-pointer scroll-my-2 items-center justify-between gap-6 px-4 py-2 md:min-h-10 md:py-1.5 ${
                    index === active ? "md:bg-(--panel)" : ""
                  }`}
                  id={`${id}-${index}`}
                  key={option.name}
                  onClick={() => choose(option.name)}
                  onPointerMove={() => setActive(index)}
                  role="option"
                  tabIndex={-1}
                >
                  <span className="wrap-anywhere">
                    {option.name && option.name === value ? (
                      <mark className="font-semibold">{option.label}</mark>
                    ) : (
                      option.label
                    )}
                  </span>
                  <span className="text-[0.9375rem] text-(--muted) tabular-nums">
                    <span className="sr-only">, </span>
                    {option.count}
                    <span className="sr-only">
                      {option.count === 1 ? " job" : " jobs"}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            {shown.length === 0 && (
              <output className="px-4 pb-5 text-(--muted)">
                None with that name.
              </output>
            )}
          </div>
        )}
      </dialog>
    </>
  );
};
