import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  Filter,
  Share2,
  GitBranch,
  Boxes,
  Tag,
  Award,
  Bot,
  FileText,
  BookOpen,
  Settings,
  Sparkles,
} from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { name: 'Overview', path: '/', icon: LayoutDashboard },
  { name: 'Datasets', path: '/datasets', icon: Database },
  { name: 'Data Preprocessing', path: '/preprocessing', icon: Filter },
  { name: 'Co-authorship Network', path: '/network', icon: Share2 },
  { name: 'SNA Centrality', path: '/centrality', icon: GitBranch },
  { name: 'Community Detection', path: '/communities', icon: Boxes },
  { name: 'Keyword Analysis', path: '/keywords', icon: Tag },
  { name: 'TOPSIS Ranking', path: '/topsis', icon: Award },
  { name: 'Local Research Assistant', path: '/assistant', icon: Bot },
  { name: 'Reports & Exports', path: '/reports', icon: FileText },
  { name: 'Methodology Comparison', path: '/methodology', icon: BookOpen },
  { name: 'Settings & Status', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-900/30">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-white leading-tight">
            AI Workforce
          </h1>
          <p className="text-[10px] text-teal-400 font-medium tracking-wide uppercase">
            Base-Paper Replication
          </p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Analytics & Modules
        </div>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150',
                  isActive
                    ? 'bg-teal-500/15 text-teal-400 border border-teal-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                )
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Paper Citation Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-[10px] text-slate-400 leading-normal">
        <p className="font-semibold text-slate-300">Maghsoudi et al. (2023)</p>
        <p className="truncate text-slate-400">Mapping AI-HRM Research</p>
        <span className="inline-block mt-1 text-[9px] text-teal-400 font-mono">v1.0 • SNA Replication</span>
      </div>
    </aside>
  );
};
