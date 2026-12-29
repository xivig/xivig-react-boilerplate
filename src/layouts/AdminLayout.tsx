import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Menu,
  PieChart,
  ReceiptText,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { CurrencySelector } from '@/components/CurrencySelector';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { useExpenses } from '@/hooks/useExpenses';
import { cn } from '@/utils/cn';

const NAV_GROUPS = [
  {
    heading: 'Overview',
    items: [
      {
        label: 'Dashboard',
        to: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    heading: 'Finance',
    items: [
      {
        label: 'Transactions',
        to: '/transactions',
        icon: ReceiptText,
      },
      {
        label: 'Budget & Tools',
        to: '/budget',
        icon: PieChart,
      },
    ],
  },
] as const;

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Expense Dashboard',
    subtitle: 'Executive overview with inline math calculator & live analytics',
  },
  '/transactions': {
    title: 'Transactions Ledger',
    subtitle: 'Search, filter, edit, or export your financial history',
  },
  '/budget': {
    title: 'Budget & Analytics',
    subtitle: 'Monthly goals, multi-currency settings, cashflow & bill splitter',
  },
};

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { settings } = useExpenses();
  const { pathname } = useLocation();

  const meta = ROUTE_TITLES[pathname] ?? {
    title: 'XivigExpense',
    subtitle: 'Modular expense calculator platform',
  };

  return (
    <div className="flex min-h-screen bg-[var(--xv-canvas)] text-[var(--xv-text)] transition-colors duration-200">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Signature XIVIG Navy Sidebar */}
      <aside
        aria-label="Admin sidebar navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-[var(--xv-sidebar)] text-[var(--xv-sidebar-text)] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          collapsed ? 'lg:w-[76px]' : 'w-[256px]'
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            'relative flex h-[68px] shrink-0 items-center border-b border-white/10',
            collapsed ? 'justify-center px-0' : 'justify-between px-4'
          )}
        >
          <Link
            to="/"
            className={cn(
              'flex items-center text-white',
              collapsed ? 'justify-center' : 'gap-2.5 overflow-hidden'
            )}
            title="Back to Front Page"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/40">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="truncate text-base font-extrabold tracking-tight">
                XIVIG<span className="text-brand-400">Expense</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="absolute -right-3 top-[22px] z-10 hidden h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[var(--xv-border)] bg-[var(--xv-surface)] text-[var(--xv-muted)] shadow-sm transition-colors hover:border-brand-600 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1.5">
              {!collapsed && (
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {group.heading}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[var(--xv-sidebar-active)] font-semibold text-white'
                          : 'text-[var(--xv-sidebar-text)] hover:bg-[var(--xv-sidebar-hover)] hover:text-white',
                        collapsed && 'justify-center px-0'
                      )
                    }
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}

          <div className="space-y-1.5 border-t border-white/10 pt-5">
            {!collapsed && (
              <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                Platform
              </p>
            )}
            <Link
              to="/"
              onClick={() => setSidebarOpen(false)}
              title={collapsed ? 'Front Page' : undefined}
              className={cn(
                'flex h-10 items-center gap-3 rounded-[10px] px-3 text-sm font-medium text-[var(--xv-sidebar-text)] transition-colors hover:bg-[var(--xv-sidebar-hover)] hover:text-white',
                collapsed && 'justify-center px-0'
              )}
            >
              <ExternalLink className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">Front Page</span>}
            </Link>
          </div>
        </nav>

        {/* Bottom Status Footer */}
        <div className="border-t border-white/10 p-3">
          {collapsed ? (
            <div
              className="flex justify-center py-1 text-emerald-400"
              title="Local-first storage active"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
          ) : (
            <div className="rounded-xl bg-white/5 p-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Local-First Mode</span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-slate-400">
                Currency:{' '}
                <strong className="font-mono text-white">{settings.currency}</strong>
                {' · '}Stored in browser
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky 68px Topbar */}
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-[var(--xv-border)] bg-[var(--xv-surface)]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="h-9 w-9 p-0 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight sm:text-lg">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-[var(--xv-muted)] sm:block">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <CurrencySelector compact />
            <Link to="/" className="hidden md:inline-flex">
              <Button variant="outline" size="sm" className="rounded-full px-3.5 text-xs">
                Front Page
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-[var(--xv-border)] bg-[var(--xv-surface)] px-4 py-4 text-xs text-[var(--xv-muted)] sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <p>
              © {new Date().getFullYear()} XIVIG Expense · Porcelain &amp; Obsidian UI
            </p>
            <p className="font-mono text-[11px]">
              React 19 · Vite 8 · TypeScript 6 · Tailwind 4
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
