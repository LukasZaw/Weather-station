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

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-4 h-4 opacity-80"
      aria-hidden="true"
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M12 .5C5.648.5.5 5.648.5 12c0 5.086 3.292 9.395 7.868 10.918.575.107.787-.248.787-.553 0-.273-.01-1.177-.016-2.136-3.2.696-3.875-1.355-3.875-1.355-.523-1.33-1.277-1.685-1.277-1.685-1.044-.714.079-.7.079-.7 1.155.081 1.764 1.187 1.764 1.187 1.028 1.762 2.696 1.253 3.352.957.104-.744.402-1.253.73-1.541-2.555-.292-5.238-1.277-5.238-5.685 0-1.255.45-2.282 1.186-3.087-.119-.293-.515-1.473.112-3.07 0 0 .967-.31 3.17 1.18a11.07 11.07 0 0 1 2.886-.388c.979.004 1.966.132 2.886.388 2.2-1.49 3.165-1.18 3.165-1.18.628 1.597.232 2.777.114 3.07.74.805 1.184 1.832 1.184 3.087 0 4.42-2.689 5.389-5.253 5.676.413.356.78 1.056.78 2.13 0 .901-.014 1.628-.014 1.85 0 .308.207.667.794.552C20.213 21.39 23.5 17.08 23.5 12 23.5 5.648 18.352.5 12 .5Z"
        clipRule="evenodd"
      />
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
        {/* Author Section */}
        <div className="px-5 py-4 border-t border-gray-700/40">
          <p className="text-sm font-semibold text-gray-200 mb-1">Autor</p>
          <a
            href="https://github.com/LukasZaw"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
          >
            <GithubIcon />
            github.com/LukasZaw
          </a>
        </div>
        <div className="px-5 py-3 text-sm text-gray-400 border-t border-gray-700/40">
          © {new Date().getFullYear()} Stacja pogodowa
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
