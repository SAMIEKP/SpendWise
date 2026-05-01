import { Component, EventEmitter, Output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { Category, CATEGORY_COLORS, Expense } from '../../models/expense.model';
import { LucideAngularModule, Pencil, Trash2, Search, Filter, RotateCcw, Download, Check, X } from 'lucide-angular';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="list-container glass">
      <div class="list-header">
        <div class="search-box">
          <lucide-icon [name]="searchIcon" class="search-icon"></lucide-icon>
          <input type="text" [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event)" placeholder="Search expenses...">
        </div>
        
        <div class="filters">
          <div class="filter-group">
            <lucide-icon [name]="filterIcon" class="filter-icon"></lucide-icon>
            <select [ngModel]="selectedCategory()" (ngModelChange)="selectedCategory.set($event)">
              <option value="All">All Categories</option>
              @for (cat of categories; track cat) {
                <option [value]="cat">{{ cat }}</option>
              }
            </select>
          </div>

          <div class="date-range">
            <input type="date" [ngModel]="startDate()" (ngModelChange)="startDate.set($event)">
            <span>to</span>
            <input type="date" [ngModel]="endDate()" (ngModelChange)="endDate.set($event)">
          </div>
          
          <button class="btn-reset" (click)="resetFilters()" title="Reset Filters">
            <lucide-icon [name]="resetIcon"></lucide-icon>
          </button>
        </div>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th (click)="toggleSort('description')">Description 
                @if (sortKey() === 'description') { <span>{{ sortDir() === 'asc' ? '↑' : '↓' }}</span> }
              </th>
              <th (click)="toggleSort('category')">Category
                @if (sortKey() === 'category') { <span>{{ sortDir() === 'asc' ? '↑' : '↓' }}</span> }
              </th>
              <th (click)="toggleSort('date')">Date
                @if (sortKey() === 'date') { <span>{{ sortDir() === 'asc' ? '↑' : '↓' }}</span> }
              </th>
              <th (click)="toggleSort('amount')">Amount
                @if (sortKey() === 'amount') { <span>{{ sortDir() === 'asc' ? '↑' : '↓' }}</span> }
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (expense of filteredExpenses(); track expense.id) {
              <tr class="expense-row">
                <td>{{ expense.description }}</td>
                <td>
                  <span class="badge" [style.background-color]="getCategoryColor(expense.category)">
                    {{ expense.category }}
                  </span>
                </td>
                <td>{{ expense.date | date:'mediumDate' }}</td>
                <td class="amount">{{ expense.amount | currency:expenseService.currency() }}</td>
                <td class="actions">
                  <button class="icon-btn edit" (click)="edit.emit(expense)" title="Edit">
                    <lucide-icon [name]="editIcon"></lucide-icon>
                  </button>
                  
                  @if (confirmDeleteId() === expense.id) {
                    <div class="confirm-actions">
                      <button class="icon-btn check" (click)="confirmDelete(expense.id)" title="Confirm Delete">
                        <lucide-icon [name]="checkIcon"></lucide-icon>
                      </button>
                      <button class="icon-btn x" (click)="confirmDeleteId.set(null)" title="Cancel">
                        <lucide-icon [name]="closeIcon"></lucide-icon>
                      </button>
                    </div>
                  } @else {
                    <button class="icon-btn delete" (click)="confirmDeleteId.set(expense.id)" title="Delete">
                      <lucide-icon [name]="deleteIcon"></lucide-icon>
                    </button>
                  }
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="empty-state">
                  <div class="empty-msg">
                    <p>No expenses found. Try adjusting your filters or add your first expense!</p>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      
      <div class="list-footer">
        @if (isClearingAll()) {
          <div class="clear-confirm glass">
            <span>Are you sure? This is permanent!</span>
            <div class="clear-buttons">
              <button class="btn-danger small" (click)="clearAll()">Yes, Clear All</button>
              <button class="btn-secondary small" (click)="isClearingAll.set(false)">Cancel</button>
            </div>
          </div>
        } @else {
          <button class="btn-danger" (click)="isClearingAll.set(true)">
            <lucide-icon [name]="deleteIcon" class="btn-icon"></lucide-icon>
            Clear All Data
          </button>
        }
        
        <button class="btn-export" (click)="exportToCSV()">
          <lucide-icon [name]="exportIcon" class="btn-icon"></lucide-icon>
          Export to CSV
        </button>
      </div>
    </div>
  `,
  styles: [`
    .list-container {
      padding: 1.5rem;
      border-radius: 24px;
      background: var(--card-bg);
      backdrop-filter: blur(12px);
      border: 1px solid var(--glass-border);
    }
    .list-header {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .search-box {
      position: relative;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 1rem;
      width: 18px;
      height: 18px;
      color: var(--muted-text);
    }
    .search-box input {
      width: 100%;
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: 12px;
      padding: 0.8rem 1.2rem 0.8rem 2.8rem;
      color: var(--text-color);
      font-size: 1rem;
    }
    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      align-items: center;
    }
    .filter-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: 10px;
      padding: 0 0.8rem;
    }
    .filter-icon { width: 16px; height: 16px; color: var(--muted-text); }
    select, .date-range input {
      background: transparent;
      border: none;
      padding: 0.5rem 0;
      color: var(--text-color);
      font-size: 0.9rem;
    }
    select:focus, .date-range input:focus { outline: none; }
    .date-range {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--muted-text);
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: 10px;
      padding: 0 0.8rem;
    }
    .date-range input { padding: 0.5rem 0.2rem; }
    .btn-reset {
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      color: var(--muted-text);
      padding: 0.5rem;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-reset:hover { color: var(--primary); border-color: var(--primary); }
    
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; color: var(--text-color); }
    th {
      text-align: left;
      padding: 1rem;
      color: var(--muted-text);
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      white-space: nowrap;
    }
    th:hover { color: var(--text-color); }
    td { padding: 1rem; border-bottom: 1px solid var(--glass-border); }
    .expense-row:hover { background: rgba(0, 0, 0, 0.02); }
    [data-theme='dark'] .expense-row:hover { background: rgba(255, 255, 255, 0.03); }

    .badge {
      padding: 0.2rem 0.6rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: #fff;
    }
    .amount { font-weight: 700; font-family: 'JetBrains Mono', monospace; }
    .actions { display: flex; gap: 0.8rem; align-items: center; }
    
    .icon-btn {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      border: 1px solid var(--input-border);
      background: var(--input-bg);
    }
    .icon-btn lucide-icon { width: 18px; height: 18px; }
    .icon-btn.edit { color: var(--primary); }
    .icon-btn.delete { color: var(--danger); }
    .icon-btn.check { color: #22c55e; border-color: #22c55e; }
    .icon-btn.x { color: var(--muted-text); }
    
    .icon-btn.edit:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
    .icon-btn.delete:hover { background: var(--danger); color: #fff; border-color: var(--danger); }
    .icon-btn.check:hover { background: #22c55e; color: #fff; }
    .icon-btn.x:hover { background: var(--muted-text); color: #fff; }

    .confirm-actions { display: flex; gap: 0.4rem; }

    .empty-state { text-align: center; padding: 4rem 2rem; color: var(--muted-text); }
    .list-footer { margin-top: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    
    .clear-confirm {
      padding: 1rem 1.5rem;
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
      border: 1px solid var(--danger);
      background: rgba(239, 68, 68, 0.05);
    }
    .clear-confirm span { font-weight: 600; font-size: 0.9rem; color: var(--danger); }
    .clear-buttons { display: flex; gap: 0.8rem; }
    .small { padding: 0.4rem 1rem; font-size: 0.8rem; border-radius: 8px; }
    .btn-secondary { background: var(--input-bg); color: var(--text-color); border: 1px solid var(--glass-border); cursor: pointer; }

    .btn-danger, .btn-export {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.7rem 1.2rem;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s;
      border: 1px solid transparent;
    }
    .btn-icon { width: 18px; height: 18px; }
    .btn-danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); border-color: rgba(239, 68, 68, 0.2); }
    .btn-danger:hover { background: var(--danger); color: #fff; }
    .btn-export { background: rgba(59, 130, 246, 0.1); color: var(--primary); border-color: rgba(59, 130, 246, 0.2); }
    .btn-export:hover { background: var(--primary); color: #fff; }
  `]
})
export class ExpenseListComponent {
  @Output() edit = new EventEmitter<Expense>();
  
  expenseService = inject(ExpenseService);
  categories = Object.values(Category);

  readonly searchIcon = Search;
  readonly filterIcon = Filter;
  readonly resetIcon = RotateCcw;
  readonly editIcon = Pencil;
  readonly deleteIcon = Trash2;
  readonly exportIcon = Download;
  readonly checkIcon = Check;
  readonly closeIcon = X;

  searchQuery = signal('');
  selectedCategory = signal('All');
  startDate = signal('');
  endDate = signal('');
  sortKey = signal<keyof Expense>('date');
  sortDir = signal<'asc' | 'desc'>('desc');

  confirmDeleteId = signal<string | null>(null);
  isClearingAll = signal(false);

  filteredExpenses = computed(() => {
    let list = [...this.expenseService.expenses()];

    if (this.searchQuery()) {
      const q = this.searchQuery().toLowerCase();
      list = list.filter(e => e.description.toLowerCase().includes(q));
    }
    if (this.selectedCategory() !== 'All') {
      list = list.filter(e => e.category === this.selectedCategory());
    }
    if (this.startDate()) {
      list = list.filter(e => e.date >= this.startDate());
    }
    if (this.endDate()) {
      list = list.filter(e => e.date <= this.endDate());
    }

    list.sort((a, b) => {
      const valA = a[this.sortKey()];
      const valB = b[this.sortKey()];
      if (valA < valB) return this.sortDir() === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDir() === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  });

  toggleSort(key: keyof Expense) {
    if (this.sortKey() === key) {
      this.sortDir.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    }
  }

  getCategoryColor(cat: Category) {
    return CATEGORY_COLORS[cat];
  }

  confirmDelete(id: string) {
    this.expenseService.deleteExpense(id);
    this.confirmDeleteId.set(null);
  }

  clearAll() {
    this.expenseService.clearAll();
    this.isClearingAll.set(false);
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('All');
    this.startDate.set('');
    this.endDate.set('');
  }

  exportToCSV() {
    const data = this.filteredExpenses();
    if (data.length === 0) return;

    const headers = ['Description', 'Category', 'Date', 'Amount'];
    const rows = data.map(e => [
      `"${e.description}"`,
      e.category,
      e.date,
      e.amount
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
