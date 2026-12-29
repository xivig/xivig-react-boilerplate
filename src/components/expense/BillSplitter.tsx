import { useState } from 'react';
import { Users } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import type { CurrencyCode } from '@/types';
import { calculateBillSplit, formatCurrency } from '@/utils/expense';

interface BillSplitterProps {
  currency: CurrencyCode;
}

const TIP_PRESETS = [0, 10, 15, 18, 20] as const;

export function BillSplitter({ currency }: BillSplitterProps) {
  const [billAmount, setBillAmount] = useState('120');
  const [people, setPeople] = useState('3');
  const [tipPercent, setTipPercent] = useState(15);

  const parsedBill = Number(billAmount);
  const parsedPeople = Number(people);
  const split = calculateBillSplit(
    Number.isFinite(parsedBill) ? parsedBill : 0,
    Number.isFinite(parsedPeople) ? parsedPeople : 1,
    tipPercent
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <CardTitle className="text-lg">Bill Splitter Calculator</CardTitle>
        </div>
        <CardDescription>
          Quickly divide a receipt or dinner bill evenly with optional tip.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label={`Bill Total (${currency})`}
            type="number"
            min="0"
            step="0.01"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
          />
          <Input
            label="People"
            type="number"
            min="1"
            step="1"
            value={people}
            onChange={(e) => setPeople(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Tip Percentage
          </span>
          <div className="flex flex-wrap gap-2">
            {TIP_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTipPercent(preset)}
                aria-pressed={tipPercent === preset}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                  tipPercent === preset
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-300 bg-transparent text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center dark:bg-slate-800/60">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Tip
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(split.tipAmount, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Total
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
              {formatCurrency(split.totalWithTip, currency)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-600 dark:text-brand-400">
              Per Person
            </p>
            <p className="mt-1 font-mono text-base font-extrabold text-brand-600 dark:text-brand-400">
              {formatCurrency(split.perPerson, currency)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
