import React from "react";
import { Link } from "react-router-dom";

function SidebarLink({ to, label, icon: Icon, active, allowHover = true }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
        active
          ? "bg-puerto-rico-50 text-puerto-rico-700"
          : `text-gray-700 ${allowHover ? "hover:bg-gray-50" : ""}`
      }`}
    >
      {Icon && <Icon className="w-4 h-4" />} {label}
    </Link>
  );
}

export default function Sidebar({ sections, currentPath, sidebarOpen, onToggleSidebar }) {
  return (
    <div className="h-full overflow-y-auto px-3 py-4 space-y-6">
      <div className="flex items-center justify-between px-1">
        {!sidebarOpen ? null : (
          <div className="text-sm font-semibold text-gray-700">Menu</div>
        )}
        {typeof onToggleSidebar === 'function' && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="inline-flex items-center justify-center h-8 w-8 text-gray-600 hover:text-gray-900 rounded-md hover:bg-gray-50"
            title={sidebarOpen ? "Thu gọn" : "Mở rộng"}
          >
            {/* Simple icon via CSS: »/« style using chevrons from unicode */}
            <span className="text-lg leading-none">{sidebarOpen ? '«' : '»'}</span>
          </button>
        )}
      </div>
      {sections.map((sec) => (
        <div key={sec.title}>
          {sidebarOpen && (
            <div className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              {sec.title}
            </div>
          )}
          <div className="space-y-1">
            {sec.links.map((l) => {
              const isDashboard = l.label === "Dashboard" || /^\/(author|reviewer|organizer|admin)$/.test(l.to);
              const active = isDashboard ? currentPath === l.to : currentPath.startsWith(l.to);
              const allowHover = isDashboard ? currentPath === l.to : true;
              return (
                <SidebarLink
                  key={l.to}
                  to={l.to}
                  label={sidebarOpen ? l.label : ''}
                  icon={l.icon}
                  active={active}
                  allowHover={allowHover}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
