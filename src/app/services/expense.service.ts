import { Injectable, signal, computed, effect } from '@angular/core';
import { Expense } from '../models/expense.model';

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {
  private readonly EXPENSES_KEY = 'expenses_data';
  private readonly BUDGET_KEY = 'monthly_budget';
  private readonly THEME_KEY = 'app_theme';
  private readonly CURRENCY_KEY = 'app_currency';
  
  // Use Angular Signals for reactive state
  private expensesSignal = signal<Expense[]>(this.loadExpenses());
  private budgetSignal = signal<number>(this.loadBudget());
  private themeSignal = signal<'light' | 'dark'>(this.loadTheme());
  private currencySignal = signal<string>(this.loadCurrency());

  // Public readonly signals
  expenses = this.expensesSignal.asReadonly();
  budget = this.budgetSignal.asReadonly();
  theme = this.themeSignal.asReadonly();
  currency = this.currencySignal.asReadonly();
  
  totalExpenses = computed(() => 
    this.expensesSignal().reduce((sum, e) => sum + e.amount, 0)
  );
  
  expenseCount = computed(() => this.expensesSignal().length);
  
  highestExpense = computed(() => 
    this.expensesSignal().reduce((max, e) => e.amount > max ? e.amount : max, 0)
  );

  budgetProgress = computed(() => {
    const total = this.totalExpenses();
    const budget = this.budgetSignal();
    if (budget <= 0) return 0;
    return Math.min((total / budget) * 100, 100);
  });

  monthlyTrends = computed(() => {
    const expenses = this.expensesSignal();
    const trends: Record<string, number> = {};
    
    expenses.forEach(e => {
      const month = e.date.substring(0, 7); // YYYY-MM
      trends[month] = (trends[month] || 0) + e.amount;
    });

    return Object.keys(trends)
      .sort()
      .slice(-6)
      .map(month => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        total: trends[month]
      }));
  });

  topCategory = computed(() => {
    const expenses = this.expensesSignal();
    if (expenses.length === 0) return null;

    const catMap: Record<string, number> = {};
    expenses.forEach(e => {
      catMap[e.category] = (catMap[e.category] || 0) + e.amount;
    });

    const top = Object.entries(catMap).reduce((a, b) => a[1] > b[1] ? a : b);
    return { name: top[0], amount: top[1] };
  });

  constructor() {
    effect(() => {
      document.documentElement.setAttribute('data-theme', this.themeSignal());
      localStorage.setItem(this.THEME_KEY, this.themeSignal());
    });
    
    effect(() => {
      localStorage.setItem(this.CURRENCY_KEY, this.currencySignal());
    });
  }

  private loadExpenses(): Expense[] {
    const data = localStorage.getItem(this.EXPENSES_KEY);
    return data ? JSON.parse(data) : [];
  }

  private loadBudget(): number {
    const data = localStorage.getItem(this.BUDGET_KEY);
    return data ? parseFloat(data) : 1000;
  }

  private loadTheme(): 'light' | 'dark' {
    const data = localStorage.getItem(this.THEME_KEY);
    return (data as 'light' | 'dark') || 'light';
  }

  private loadCurrency(): string {
    return localStorage.getItem(this.CURRENCY_KEY) || 'USD';
  }

  private saveExpenses(expenses: Expense[]) {
    localStorage.setItem(this.EXPENSES_KEY, JSON.stringify(expenses));
  }

  addExpense(expense: Omit<Expense, 'id'>) {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID()
    };
    this.expensesSignal.update(prev => {
      const next = [...prev, newExpense];
      this.saveExpenses(next);
      return next;
    });
  }

  updateExpense(updatedExpense: Expense) {
    this.expensesSignal.update(prev => {
      const next = prev.map(e => e.id === updatedExpense.id ? updatedExpense : e);
      this.saveExpenses(next);
      return next;
    });
  }

  deleteExpense(id: string) {
    this.expensesSignal.update(prev => {
      const next = prev.filter(e => e.id !== id);
      this.saveExpenses(next);
      return next;
    });
  }

  updateBudget(amount: number) {
    this.budgetSignal.set(amount);
    localStorage.setItem(this.BUDGET_KEY, amount.toString());
  }

  setCurrency(code: string) {
    this.currencySignal.set(code);
  }

  toggleTheme() {
    this.themeSignal.update(t => t === 'light' ? 'dark' : 'light');
  }

  clearAll() {
    this.expensesSignal.set([]);
    localStorage.removeItem(this.EXPENSES_KEY);
  }
}
