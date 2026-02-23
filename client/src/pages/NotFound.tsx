import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function NotFoundPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const toggleSidebar = useCallback(() => setSidebarOpen((o) => !o), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeSidebar();
    }
    if (sidebarOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen, closeSidebar]);

  useEffect(() => {
    if (!sidebarOpen) setTimeout(() => hamburgerRef.current?.focus(), 0);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen w-full bg-zinc-900 text-gray-100">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div
        className="mx-auto max-w-6xl px-3 md:px-6 lg:px-8 py-2 md:py-3"
        aria-hidden={sidebarOpen ? true : undefined}
      >
        <Header
          title="404 — Nie znaleziono"
          sidebarOpen={sidebarOpen}
          onToggleSidebar={toggleSidebar}
          buttonRef={hamburgerRef}
        />

        <section className="bg-zinc-800 rounded-2xl shadow-lg border border-white/5 p-6">
          <h2 className="text-sm font-semibold">Ta strona nie istnieje</h2>
          <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
            Link może być nieaktualny albo wpisano zły adres. Skorzystaj z menu
            lub wróć na stronę główną.
          </p>
          <div className="mt-4">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 transition-colors"
            >
              Przejdź do strony głównej
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
