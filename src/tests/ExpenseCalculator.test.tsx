import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { CurrencySelector } from '@/components/CurrencySelector';
import { BillSplitter } from '@/components/expense/BillSplitter';
import { ExpenseProvider } from '@/context/ExpenseContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AdminLayout } from '@/layouts/AdminLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { LandingPage } from '@/pages/LandingPage';

describe('Expense Calculator Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the XIVIG front page with live preview and dashboard CTA', () => {
    render(
      <ExpenseProvider>
        <MemoryRouter>
          <LandingPage />
        </MemoryRouter>
      </ExpenseProvider>
    );

    expect(
      screen.getByRole('heading', { name: /master your cashflow/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/top expense categories/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /dashboard/i }).length).toBeGreaterThan(0);
  });

  it('adds an expense using an inline math expression, toggles category table, and deletes it', async () => {
    const user = userEvent.setup();
    render(
      <ExpenseProvider>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </ExpenseProvider>
    );

    await user.type(screen.getByLabelText(/description/i), 'Team Lunch');
    await user.type(screen.getByLabelText(/amount/i), '25 + 15.5');
    expect(screen.getByText(/calculated:/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(screen.getByText('Team Lunch')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /table/i }));
    expect(screen.getByRole('table')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete team lunch/i }));
    expect(screen.queryByText('Team Lunch')).not.toBeInTheDocument();
  });

  it('collapses and expands AdminLayout sidebar cleanly with currency selector', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ExpenseProvider>
          <MemoryRouter initialEntries={['/dashboard']}>
            <AdminLayout />
          </MemoryRouter>
        </ExpenseProvider>
      </ThemeProvider>
    );

    const toggle = screen.getByRole('button', { name: /collapse sidebar/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText(/select currency/i)).toHaveValue('INR');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: /expand sidebar/i })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('defaults to INR and switches currency via CurrencySelector', async () => {
    const user = userEvent.setup();
    render(
      <ExpenseProvider>
        <MemoryRouter>
          <CurrencySelector compact />
          <DashboardPage />
        </MemoryRouter>
      </ExpenseProvider>
    );

    const select = screen.getByLabelText(/select currency/i);
    expect(select).toHaveValue('INR');
    expect(screen.getAllByText(/₹/).length).toBeGreaterThan(0);

    await user.selectOptions(select, 'USD');
    expect(select).toHaveValue('USD');
    expect(screen.getAllByText(/\$/).length).toBeGreaterThan(0);
  });

  it('updates BillSplitter total per person when tip changes', async () => {
    const user = userEvent.setup();
    render(<BillSplitter currency="USD" />);

    const billInput = screen.getByLabelText(/bill total/i);
    await user.clear(billInput);
    await user.type(billInput, '100');

    const peopleInput = screen.getByLabelText(/people/i);
    await user.clear(peopleInput);
    await user.type(peopleInput, '4');

    await user.click(screen.getByRole('button', { name: '20%' }));

    expect(screen.getByText('$30.00')).toBeInTheDocument();
    expect(screen.getByText('$120.00')).toBeInTheDocument();
  });
});
