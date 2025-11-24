import React from "react";

export interface HeaderProps {
  title: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  right?: React.ReactNode;
  buttonRef?: React.Ref<HTMLButtonElement>;
}

export default function Header({
  title,
  sidebarOpen,
  onToggleSidebar,
  right,
  buttonRef,
}: HeaderProps) {
  return (
    <header className="w-full flex justify-between items-center p-3 bg-zinc-800 rounded-2xl shadow-lg mb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Zamknij menu" : "Otwórz menu"}
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-700/60 hover:bg-zinc-700 transition-colors"
          ref={buttonRef}
        >
          <span className="sr-only">Menu</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-6 h-6 text-gray-200"
          >
            {sidebarOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <>
                <path d="M3 6h18" />
                <path d="M3 12h18" />
                <path d="M3 18h18" />
              </>
            )}
          </svg>
        </button>
        <h1 className="sm:text-xl font-semibold text-md px-1">{title}</h1>
      </div>
      <div className="flex flex-col items-end gap-1">{right}</div>
    </header>
  );
}
