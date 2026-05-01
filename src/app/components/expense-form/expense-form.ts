import { Component, EventEmitter, Input, Output, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category, Expense } from '../../models/expense.model';
import { ExpenseService } from '../../services/expense.service';
import { LucideAngularModule, X } from 'lucide-angular';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="modal-overlay" (click)="onClose()">
      <div class="modal-content glass" (click)="$event.stopPropagation()">
        <header>
          <h2>{{ editExpense ? 'Edit Expense' : 'Add New Expense' }}</h2>
          <button class="close-btn" (click)="onClose()">
            <lucide-icon [name]="closeIcon"></lucide-icon>
          </button>
        </header>

        <form [formGroup]="expenseForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label>Description</label>
            <input type="text" formControlName="description" placeholder="What did you buy?">
            @if (expenseForm.get('description')?.touched && expenseForm.get('description')?.errors?.['required']) {
              <small class="error">Description is required</small>
            }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Amount</label>
              <input type="number" formControlName="amount" step="0.01" min="0.01" placeholder="0.00">
              @if (expenseForm.get('amount')?.touched && expenseForm.get('amount')?.errors?.['required']) {
                <small class="error">Amount is required</small>
              }
              @if (expenseForm.get('amount')?.errors?.['min']) {
                <small class="error">Amount must be greater than 0</small>
              }
            </div>

            <div class="form-group">
              <label>Category</label>
              <select formControlName="category">
                @for (cat of categories; track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Date</label>
            <input type="date" formControlName="date">
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary" (click)="onClose()">Cancel</button>
            <button type="submit" class="btn-primary" [disabled]="expenseForm.invalid">
              {{ editExpense ? 'Update Expense' : 'Add Expense' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.3s ease;
    }
    [data-theme='dark'] .modal-overlay { background: rgba(0, 0, 0, 0.6); }

    .modal-content {
      width: 100%;
      max-width: 500px;
      padding: 2rem;
      border-radius: 24px;
      background: var(--card-bg);
      border: 1px solid var(--glass-border);
      animation: slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 20px 50px rgba(0,0,0,0.15);
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    h2 { color: var(--text-color); margin: 0; font-size: 1.5rem; }
    .close-btn {
      background: none;
      border: none;
      color: var(--muted-text);
      cursor: pointer;
      display: flex;
      align-items: center;
      transition: color 0.2s;
    }
    .close-btn:hover { color: var(--danger); }
    
    .form-group {
      margin-bottom: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
    label {
      color: var(--muted-text);
      font-size: 0.9rem;
      font-weight: 500;
    }
    input, select {
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      border-radius: 12px;
      padding: 0.8rem 1rem;
      color: var(--text-color);
      font-size: 1rem;
      transition: all 0.2s;
    }
    input:focus, select:focus {
      outline: none;
      background: var(--input-bg);
      border-color: var(--primary);
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
    }
    .error { color: var(--danger); font-size: 0.8rem; margin-top: 0.2rem; }
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 1rem;
    }
    button {
      padding: 0.8rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
    }
    .btn-primary {
      background: var(--primary);
      color: #fff;
    }
    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
      transform: translateY(-2px);
    }
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .btn-secondary {
      background: var(--input-bg);
      border: 1px solid var(--input-border);
      color: var(--text-color);
    }
    .btn-secondary:hover {
      background: var(--glass-border);
    }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { 
      from { opacity: 0; transform: translateY(20px); } 
      to { opacity: 1; transform: translateY(0); } 
    }
  `]
})
export class ExpenseFormComponent implements OnInit {
  @Input() editExpense?: Expense;
  @Output() close = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private expenseService = inject(ExpenseService);

  readonly closeIcon = X;

  expenseForm!: FormGroup;
  categories = Object.values(Category);

  ngOnInit() {
    this.expenseForm = this.fb.group({
      description: [this.editExpense?.description || '', [Validators.required]],
      amount: [this.editExpense?.amount || '', [Validators.required, Validators.min(0.01)]],
      category: [this.editExpense?.category || Category.Other, [Validators.required]],
      date: [this.editExpense?.date || new Date().toISOString().split('T')[0], [Validators.required]]
    });
  }

  onSubmit() {
    if (this.expenseForm.valid) {
      if (this.editExpense) {
        this.expenseService.updateExpense({
          ...this.editExpense,
          ...this.expenseForm.value
        });
      } else {
        this.expenseService.addExpense(this.expenseForm.value);
      }
      this.close.emit();
    }
  }

  onClose() {
    this.close.emit();
  }
}
