import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ExpenseListComponent } from './components/expense-list/expense-list';
import { ExpenseFormComponent } from './components/expense-form/expense-form';
import { ExpenseService } from './services/expense.service';
import { Expense } from './models/expense.model';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Wallet, Sun, Moon, Plus, DollarSign, Euro, Banknote } from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DashboardComponent, ExpenseListComponent, ExpenseFormComponent, LucideAngularModule, FormsModule],
  template: `
    <div class="app-shell" [attr.data-theme]="expenseService.theme()">
      <nav class="navbar glass">
        <div class="container">
          <div class="brand">
            <lucide-icon [name]="walletIcon" class="logo-icon"></lucide-icon>
            <h1 class="brand-name">SpendWise</h1>
          </div>
          <div class="nav-actions">
            <div class="currency-picker glass">
              <lucide-icon [name]="currencyIcon" class="curr-icon"></lucide-icon>
              <select [ngModel]="expenseService.currency()" (ngModelChange)="expenseService.setCurrency($event)">
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="MWK">MWK (K)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>

            <button class="theme-toggle" (click)="expenseService.toggleTheme()" [title]="'Switch to ' + (expenseService.theme() === 'light' ? 'dark' : 'light') + ' mode'">
              <lucide-icon [name]="expenseService.theme() === 'light' ? moonIcon : sunIcon"></lucide-icon>
            </button>
            <button class="btn-add" (click)="showForm.set(true)">
              <lucide-icon [name]="plusIcon" class="plus-icon"></lucide-icon>
              <span>New Expense</span>
            </button>
          </div>
        </div>
      </nav>

      <main class="container">
        <app-dashboard />
        <app-expense-list (edit)="onEdit($event)" />
      </main>

      @if (showForm()) {
        <app-expense-form 
          [editExpense]="selectedExpense()" 
          (close)="onCloseForm()" />
      }

      <footer class="footer">
        <div class="container">
          <p>&copy; 2026 SpendWise.</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background-color: var(--bg-color);
      color: var(--text-color);
      transition: background-color 0.3s ease;
    }
    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      padding: 0.8rem 0;
      margin-bottom: 1.5rem;
      background: var(--navbar-bg);
      border-bottom: 1px solid var(--glass-border);
    }
    .container {
      width: 95%;
      max-width: 1200px;
      margin: 0 auto;
    }
    nav .container {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 0.8rem;
    }
    .logo-icon { color: var(--primary); width: 28px; height: 28px; }
    .brand-name {
      font-size: 1.5rem; font-weight: 800; margin: 0;
      letter-spacing: -0.5px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .nav-actions {
      display: flex; align-items: center; gap: 1rem;
    }

    .currency-picker {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0 0.8rem; height: 40px; border-radius: 12px;
      background: var(--input-bg); border: 1px solid var(--glass-border);
    }
    .curr-icon { width: 16px; height: 16px; color: var(--muted-text); }
    .currency-picker select {
      background: transparent; border: none; color: var(--text-color);
      font-weight: 600; font-size: 0.85rem; cursor: pointer; outline: none;
    }

    .theme-toggle {
      background: var(--input-bg); border: 1px solid var(--glass-border);
      color: var(--text-color); width: 40px; height: 40px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s;
    }
    .theme-toggle:hover { background: var(--glass-border); }
    
    .btn-add {
      background: var(--primary); color: #fff; border: none;
      padding: 0.7rem 1.2rem; border-radius: 12px; font-weight: 700;
      display: flex; align-items: center; gap: 0.5rem; cursor: pointer;
      transition: all 0.3s; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
      font-size: 0.9rem;
    }
    .btn-add:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3); }
    .plus-icon { width: 18px; height: 18px; }
    
    main { flex: 1; padding-bottom: 3rem; }
    .footer {
      padding: 2rem 0; text-align: center; color: var(--muted-text);
      font-size: 0.85rem; border-top: 1px solid var(--glass-border);
      background: var(--navbar-bg);
    }
  `]
})
export class App {
  expenseService = inject(ExpenseService);
  showForm = signal(false);
  selectedExpense = signal<Expense | undefined>(undefined);

  readonly walletIcon = Wallet;
  readonly sunIcon = Sun;
  readonly moonIcon = Moon;
  readonly plusIcon = Plus;
  readonly currencyIcon = Banknote;

  onEdit(expense: Expense) {
    this.selectedExpense.set(expense);
    this.showForm.set(true);
  }

  onCloseForm() {
    this.showForm.set(false);
    this.selectedExpense.set(undefined);
  }
}
