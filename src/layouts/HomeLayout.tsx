import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { LayoutGrid, Menu, Wallet, X } from 'lucide-react';
import { CurrencySelector } from '@/components/CurrencySelector';
import { GithubIcon } from '@/components/icons/GithubIcon';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/Button';

const REPO_URL = 'https://github.com/xivig/xivig-react-boilerplate';

const HOME_NAV = [
  { label: 'Overview', href: `${import.meta.env.BASE_URL}#overview`, isRoute: false },
  { label: 'Calculator', href: '/dashboard', isRoute: true },
  { label: 'Transactions', href: '/transactions', isRoute: true },
  { label: 'Budget Tools', href: '/budget', isRoute: true },
] as const;

export function HomeLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 transition-colors duration-200 dark:bg-[#080b0e] dark:text-slate-100">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md dark:border-white/10 dark:bg-[#080b0e]/85">
        <div className="container mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm shadow-brand-600/30">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              XIVIG<span className="text-brand-600 dark:text-brand-400">Expense</span>
            </span>
          </Link>

          <nav
            aria-label="Front page navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {HOME_NAV.map((item) =>
              item.isRoute ? (
                <NavLink
                  key={item.label}
                  to={item.href}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-600/12 text-brand-600 dark:text-brand-300'
                        : 'text-slate-600 hover:bg-brand-600/8 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-brand-600/8 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-2">
            <CurrencySelector compact className="hidden sm:inline-flex" />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex"
              aria-label="GitHub Repository"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
                <GithubIcon className="h-4 w-4" />
              </span>
            </a>
            <ThemeToggle />
            <Link to="/dashboard" className="hidden sm:inline-flex">
              <Button size="sm" className="gap-1.5 rounded-full px-4">
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </Button>
            </Link>

            <div className="lg:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="h-9 w-9 rounded-full p-0"
                aria-label="Toggle menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile front page navigation"
            className="space-y-1 border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#080b0e]"
          >
            {HOME_NAV.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/5"
                >
                  {item.label}
                </a>
              )
            )}
            <div className="border-t border-slate-200 pt-2 dark:border-white/10">
              <CurrencySelector className="w-full" />
            </div>
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 block"
            >
              <Button className="w-full gap-2 rounded-full">
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Open Live Dashboard</span>
              </Button>
            </Link>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-[#f1f5f9] py-10 dark:border-white/10 dark:bg-[#06080b]">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:px-6 dark:text-slate-400">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <Wallet className="h-4 w-4 text-brand-600" aria-hidden="true" />
            <span>XIVIG Expense</span>
          </div>
          <p className="text-xs">
            © {new Date().getFullYear()} XIVIG. Built on Porcelain &amp; Obsidian tokens —
            local-first &amp; MIT licensed.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link
              to="/dashboard"
              className="hover:text-brand-600 dark:hover:text-brand-400"
            >
              Dashboard
            </Link>
            <Link
              to="/transactions"
              className="hover:text-brand-600 dark:hover:text-brand-400"
            >
              Transactions
            </Link>
            <Link to="/budget" className="hover:text-brand-600 dark:hover:text-brand-400">
              Budget
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
