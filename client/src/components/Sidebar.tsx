import { useEffect, useRef, type JSX } from "react";
import { NavLink } from "react-router-dom";

export interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

function DashboardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 4m0 1a1 1 0 0 1 1 -1h14a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1z" />
      <path d="M4 12m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
      <path d="M14 12l6 0" />
      <path d="M14 16l6 0" />
      <path d="M14 20l6 0" />
    </svg>
  );
}

function HistoryIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M4 18v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" />
      <path d="M7 14l3 -3l2 2l3 -3l2 2" />
    </svg>
  );
}

function SensorsIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M13.41 10.59l2.59 -2.59" />
      <path d="M7 12a5 5 0 0 1 5 -5" />
    </svg>
  );
}

function UptimeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M12 20m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
      <path d="M10 20h-6" />
      <path d="M14 20h6" />
      <path d="M12 15l-2 -2h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h10a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-3l-2 2z" />
    </svg>
  );
}

const navItems: Array<{ label: string; to: string; icon?: JSX.Element }> = [
  {
    label: "Strona główna",
    to: "/",
    icon: <DashboardIcon className="w-7 h-7" />,
  },
  {
    label: "Dane historyczne",
    to: "/historical",
    icon: <HistoryIcon className="w-7 h-7" />,
  },
  {
    label: "Czujniki",
    to: "/#sensors",
    icon: <SensorsIcon className="w-7 h-7" />,
  },
  {
    label: "Uptime",
    to: "/uptime",
    icon: <UptimeIcon className="w-7 h-7" />,
  },
];

export function Sidebar({ open, onClose }: SidebarProps): JSX.Element {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // When opened, focus the close button for better accessibility
  useEffect(() => {
    if (open) closeBtnRef.current?.focus();
  }, [open]);

  return (
    <>
      {/* Overlay for small screens */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-[1px] transition-opacity duration-400 ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={open ? "true" : "false"}
      />
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-gray-850 bg-gray-800 shadow-xl border-r border-gray-700/40 flex flex-col transition-transform duration-300 will-change-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal={open ? "true" : "false"}
        aria-label="Nawigacja"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700/40">
          <span className="text-2xl font-semibold text-gray-200">Menu</span>
          <button
            onClick={onClose}
            aria-label="Zamknij menu"
            className="p-2 rounded-md hover:bg-gray-700/60 text-gray-300"
            ref={closeBtnRef}
          >
            ×
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className="flex items-center gap-2 text-gray-200 hover:bg-gray-700/60 rounded-lg px-3 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-5 py-3 text-sm text-gray-400 border-t border-gray-700/40">
          © {new Date().getFullYear()} Stacja pogodowa
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
