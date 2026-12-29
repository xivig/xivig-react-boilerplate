import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Calculator,
  Code2,
  Cpu,
  Download,
  Globe,
  LayoutGrid,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { GithubIcon } from '@/components/icons/GithubIcon';
import { XivigLogo } from '@/components/icons/XivigLogo';
import { Button } from '@/components/ui/Button';
import { useExpenses } from '@/hooks/useExpenses';
import {
  calculateSummary,
  filterTransactions,
  formatCurrency,
  getCurrentMonthKey,
  getMonthLabel,
  groupExpensesByCategory,
} from '@/utils/expense';

const PILLARS = [
  {
    step: '01 · CALC ENGINE',
    title: 'Inline Math Calculator',
    description:
      'Type expressions like (42.50 + 18) * 2 directly into the amount field. Zero eval() — pure recursive-descent parser.',
    footerLabel: 'Safe Parser',
    actionLabel: 'Try It',
    href: '/dashboard',
    icon: <Calculator className="h-5 w-5" aria-hidden="true" />,
    iconWrap: 'bg-brand-600/10 text-brand-600 dark:text-brand-400',
  },
  {
    step: '02 · WCAG 2.2 AA',
    title: 'Porcelain & Obsidian',
    description:
      'Signature XIVIG dual-theme token system with crisp Porcelain light surfaces, deep Obsidian dark mode, and navy navigation.',
    footerLabel: 'Studio Tokens',
    actionLabel: 'Open UI',
    href: '/dashboard',
    icon: <Palette className="h-5 w-5" aria-hidden="true" />,
    iconWrap: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
  {
    step: '03 · 5 CURRENCIES',
    title: 'Budgets & Bill Splitting',
    description:
      'Track USD, EUR, GBP, INR, or JPY with daily safe-spend pacing, 6-month cashflow charts, and an instant bill splitter.',
    footerLabel: 'Analytics Suite',
    actionLabel: 'Explore',
    href: '/budget',
    icon: <Globe className="h-5 w-5" aria-hidden="true" />,
    iconWrap: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    step: '04 · LOCAL-FIRST',
    title: 'Private & CSV Ready',
    description:
      'Every transaction stays in your browser storage with zero tracking APIs, instant filtering, and one-click CSV export.',
    footerLabel: 'Data Control',
    actionLabel: 'Ledger',
    href: '/transactions',
    icon: <ShieldCheck className="h-5 w-5" aria-hidden="true" />,
    iconWrap: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
] as const;

const TECH_PILLS = [
  { label: 'React 19.3', icon: <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> },
  { label: 'Vite 8 (Rolldown)', icon: <Zap className="h-3.5 w-3.5 text-amber-500" /> },
  { label: 'TypeScript 6', icon: <Code2 className="h-3.5 w-3.5 text-brand-600" /> },
  { label: 'Tailwind CSS 4', icon: <Palette className="h-3.5 w-3.5 text-sky-500" /> },
  { label: 'React Router 8', icon: <LayoutGrid className="h-3.5 w-3.5 text-rose-500" /> },
  {
    label: 'Zero Audit Alerts',
    icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />,
  },
] as const;

export function LandingPage() {
  const { transactions, settings } = useExpenses();
  const currentMonthKey = getCurrentMonthKey();

  const currentMonthTransactions = useMemo(
    () => filterTransactions(transactions, { month: currentMonthKey }),
    [transactions, currentMonthKey]
  );

  const summary = useMemo(
    () => calculateSummary(currentMonthTransactions, settings.monthlyBudget),
    [currentMonthTransactions, settings.monthlyBudget]
  );

  const topCategories = useMemo(
    () => groupExpensesByCategory(currentMonthTransactions).slice(0, 4),
    [currentMonthTransactions]
  );

  return (
    <>
      {/* HERO SHOWCASE SECTION */}
      <section id="home" className="relative overflow-hidden py-16 lg:py-24">
        <div className="xv-hero-glow-1" aria-hidden="true" />
        <div className="xv-hero-glow-2" aria-hidden="true" />

        <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <Link
                to="/dashboard"
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-600/20 bg-brand-600/10 px-3.5 py-1.5 text-xs font-bold text-brand-600 shadow-sm transition-colors hover:bg-brand-600/15 dark:text-brand-300"
              >
                <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  v3.0
                </span>
                <span>XIVIG Expense Calculator Platform</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <h1 className="mb-5 text-4xl font-black leading-[1.1] tracking-tight text-slate-900 sm:text-5xl xl:text-6xl dark:text-white">
                Master Your{' '}
                <span className="xv-text-gradient">Cashflow &amp; Expenses</span> with
                Precision.
              </h1>

              <p className="mb-7 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Built on the XIVIG Elite dashboard architecture with Porcelain &amp;
                Obsidian design tokens — combining an inline math calculator, live
                category analytics, and private browser-first budgeting.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    className="gap-2 rounded-full px-7 font-bold shadow-lg shadow-brand-600/25"
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    <span>Live Dashboard</span>
                  </Button>
                </Link>
                <Link to="/budget">
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 rounded-full px-6 font-bold"
                  >
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    <span>Budget &amp; Splitter</span>
                  </Button>
                </Link>
                <a
                  href="https://github.com/xivig/xivig-react-boilerplate"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              </div>

              {/* Hero Metrics */}
              <div
                className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200 pt-7 dark:border-white/10"
                role="region"
                aria-label="Platform highlights"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/12 text-brand-600 dark:text-brand-400">
                      <Zap className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-black text-slate-900 dark:text-white">
                      100<span className="text-brand-600 dark:text-brand-400">%</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    Local-First
                  </p>
                  <p className="text-[11px] text-slate-500">Zero external APIs</p>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/12 text-cyan-600 dark:text-cyan-400">
                      <Globe className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-black text-slate-900 dark:text-white">
                      5
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    Currencies
                  </p>
                  <p className="text-[11px] text-slate-500">
                    USD · EUR · GBP · INR · JPY
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-black text-slate-900 dark:text-white">
                      AA
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    WCAG 2.2 Target
                  </p>
                  <p className="text-[11px] text-slate-500">Light &amp; Dark Themes</p>
                </div>
              </div>
            </div>

            {/* Right Live Showcase Window */}
            <div className="relative lg:col-span-6">
              <div className="xv-showcase-window overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-white/10 dark:bg-[#0e1016]">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-slate-500">
                    xivig.expense // {getMonthLabel(currentMonthKey).toLowerCase()}
                  </span>
                  <span className="rounded-full bg-brand-600/12 px-2 py-0.5 text-[10px] font-bold text-brand-600 dark:text-brand-300">
                    LIVE UI
                  </span>
                </div>

                {/* Embedded Live Dashboard Preview */}
                <div className="grid grid-cols-12 bg-[#f6f8fc] dark:bg-[#0a0b0f]">
                  {/* Mini Navy Sidebar */}
                  <div className="col-span-3 hidden flex-col gap-2 bg-[#101b33] p-3 text-slate-400 sm:flex dark:bg-[#0e0f14]">
                    <div className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-bold text-white">
                      <XivigLogo size="sm" className="h-4 w-4" />
                      XIVIG
                    </div>
                    <div className="rounded-md bg-brand-600/25 px-2 py-1.5 text-[11px] font-semibold text-white">
                      Dashboard
                    </div>
                    <div className="px-2 py-1 text-[11px]">Transactions</div>
                    <div className="px-2 py-1 text-[11px]">Budget</div>
                    <div className="px-2 py-1 text-[11px]">Bill Splitter</div>
                  </div>

                  {/* Mini Content Canvas */}
                  <div className="col-span-12 space-y-3 p-4 sm:col-span-9">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-[#252834] dark:bg-[#14161d]">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Net Balance
                        </p>
                        <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                          {formatCurrency(summary.balance, settings.currency)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-[#252834] dark:bg-[#14161d]">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Total Expenses
                        </p>
                        <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                          {formatCurrency(summary.totalExpenses, settings.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#252834] dark:bg-[#14161d]">
                      <div className="mb-2.5 flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          Top Expense Categories
                        </p>
                        <span className="font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                          {summary.savingsRate}% saved
                        </span>
                      </div>
                      <div className="space-y-2">
                        {topCategories.length === 0 ? (
                          <p className="text-xs text-slate-500">
                            No expenses yet — launch the dashboard to start tracking.
                          </p>
                        ) : (
                          topCategories.map((cat) => (
                            <div key={cat.category} className="space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  {cat.label}
                                </span>
                                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                  {formatCurrency(cat.total, settings.currency)}
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.min(100, cat.percent)}%`,
                                    backgroundColor: cat.color,
                                  }}
                                />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Glass Badges */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-0">
                <div className="xv-card flex items-center gap-3 p-3 backdrop-blur-md lg:absolute lg:-top-5 lg:-right-4 lg:w-56 lg:shadow-lg">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">Monthly Income</p>
                    <p className="font-mono text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(summary.totalIncome, settings.currency)}
                    </p>
                  </div>
                </div>

                <div className="xv-card flex items-center gap-3 p-3 backdrop-blur-md lg:absolute lg:-bottom-5 lg:-left-4 lg:w-60 lg:shadow-lg">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600/15 text-brand-600 dark:text-brand-400">
                    <Cpu className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">Budget Health</p>
                    <p className="font-mono text-xs font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {summary.budgetUsedPercent}% used{' '}
                      <span className="text-slate-500">
                        ({summary.isOverBudget ? 'Over' : 'On track'})
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TECH STACK RIBBON */}
      <div className="border-y border-slate-200 bg-[#f8fafc] py-6 dark:border-white/10 dark:bg-[#0c1015]">
        <div className="container mx-auto max-w-7xl px-4 text-center sm:px-6">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">
            Enterprise Stack &amp; Standards
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {TECH_PILLS.map((pill) => (
              <span
                key={pill.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs dark:border-white/10 dark:bg-[#14161d] dark:text-slate-200"
              >
                {pill.icon}
                {pill.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* PLATFORM PILLARS */}
      <section id="overview" className="py-16 lg:py-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-3 inline-block rounded-full bg-brand-600/10 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-300">
                Platform Pillars
              </span>
              <h2 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Built Different. Engineered for Clarity.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600 sm:text-base dark:text-slate-400">
                Every workflow from the XIVIG admin template reimagined for fast daily
                expense tracking and financial planning.
              </p>
            </div>
            <Link to="/dashboard">
              <Button variant="outline" className="gap-1.5 rounded-full px-5 font-bold">
                <span>Launch Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className="xv-card flex flex-col justify-between p-6 hover:-translate-y-1 hover:border-brand-600"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${pillar.iconWrap}`}
                    >
                      {pillar.icon}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-600 dark:bg-white/5 dark:text-slate-300">
                      {pillar.step}
                    </span>
                  </div>
                  <h3 className="mb-2 text-base font-black text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {pillar.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3.5 dark:border-white/10">
                  <span className="text-[11px] font-semibold text-slate-500">
                    {pillar.footerLabel}
                  </span>
                  <Link
                    to={pillar.href}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {pillar.actionLabel}
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="pb-16 lg:pb-24">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-[#101b33] p-8 text-white sm:p-12 dark:border dark:border-white/10 dark:bg-[#111520]">
            <div className="xv-hero-glow-1" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Ready to calculate your month in seconds?
                </h2>
                <p className="mt-2 text-sm text-slate-300 sm:text-base">
                  Open the full XIVIG Executive Expense Dashboard with sample data loaded
                  — edit, filter, split bills, or export CSV immediately.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    className="gap-2 rounded-full bg-white px-7 font-bold text-[#101b33] hover:bg-slate-100"
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    <span>Open Dashboard</span>
                  </Button>
                </Link>
                <Link to="/transactions">
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 rounded-full border-white/25 px-6 font-bold text-white hover:bg-white/10"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>View Ledger</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
