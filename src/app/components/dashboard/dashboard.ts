import { Component, computed, inject, viewChild, ElementRef, AfterViewInit, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../services/expense.service';
import { Chart, registerables } from 'chart.js';
import { CATEGORY_COLORS, Category } from '../../models/expense.model';
import { LucideAngularModule, TrendingUp, AlertCircle, Info, ArrowUpRight } from 'lucide-angular';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="dashboard-container">
      <div class="summary-grid">
        <div class="summary-card">
          <span class="label">Total Expenses</span>
          <span class="value">{{ expenseService.totalExpenses() | currency:expenseService.currency() }}</span>
        </div>
        <div class="summary-card">
          <span class="label">Count</span>
          <span class="value">{{ expenseService.expenseCount() }}</span>
        </div>
        <div class="summary-card">
          <span class="label">Highest Expense</span>
          <span class="value">{{ expenseService.highestExpense() | currency:expenseService.currency() }}</span>
        </div>
      </div>

      <div class="dashboard-middle-grid">
        <div class="budget-section glass">
          <div class="budget-header">
            <h3>Monthly Budget</h3>
            <div class="budget-input">
              <input type="number" [ngModel]="expenseService.budget()" (ngModelChange)="expenseService.updateBudget($event)" step="100">
            </div>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="expenseService.budgetProgress()" [style.background]="getProgressColor()"></div>
          </div>
          <div class="budget-stats">
            <span>{{ expenseService.totalExpenses() | currency:expenseService.currency() }} spent</span>
            <span>{{ expenseService.budget() | currency:expenseService.currency() }} limit</span>
          </div>
        </div>

        <div class="insights-section glass">
          <h3>Smart Insights</h3>
          @if (expenseService.expenses().length > 0) {
            <div class="insight-list">
              <div class="insight-item">
                <lucide-icon [name]="trendingIcon" class="insight-icon trend"></lucide-icon>
                <div class="insight-content">
                  <p>Top Category: <strong>{{ expenseService.topCategory()?.name }}</strong></p>
                  <small>You've spent {{ expenseService.topCategory()?.amount | currency:expenseService.currency() }} here.</small>
                </div>
              </div>
              @if (expenseService.budgetProgress() > 90) {
                <div class="insight-item">
                  <lucide-icon [name]="alertIcon" class="insight-icon danger"></lucide-icon>
                  <div class="insight-content">
                    <p>Budget Warning!</p>
                    <small>You are at {{ expenseService.budgetProgress() | number:'1.0-0' }}% of your limit.</small>
                  </div>
                </div>
              } @else {
                <div class="insight-item">
                  <lucide-icon [name]="infoIcon" class="insight-icon info"></lucide-icon>
                  <div class="insight-content">
                    <p>On Track</p>
                    <small>Keep it up! You have {{ (expenseService.budget() - expenseService.totalExpenses()) | currency:expenseService.currency() }} remaining.</small>
                  </div>
                </div>
              }
            </div>
          } @else {
            <p class="empty-msg">Add some expenses to see insights.</p>
          }
        </div>
      </div>
      
      <div class="main-stats-grid">
        <div class="chart-container glass">
          <h3>Spending Breakdown</h3>
          <div class="canvas-wrapper">
            <canvas #pieCanvas></canvas>
          </div>
        </div>

        <div class="chart-container glass">
          <h3>Monthly Trend</h3>
          <div class="canvas-wrapper">
            <canvas #trendCanvas></canvas>
          </div>
        </div>
      </div>

      <div class="category-summary glass">
        <h3>Detailed Breakdown</h3>
        <div class="category-grid">
          @for (item of categoryTotals(); track item.category) {
            <div class="category-card">
              <div class="cat-header">
                <span class="dot" [style.background]="item.color"></span>
                <span class="name">{{ item.category }}</span>
              </div>
              <div class="cat-value">
                <span class="amount">{{ item.total | currency:expenseService.currency() }}</span>
                <span class="percentage">{{ (item.total / expenseService.totalExpenses()) | percent:'1.0-0' }}</span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { display: flex; flex-direction: column; gap: 1.5rem; margin-bottom: 2rem; }
    .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
    .summary-card {
      background: var(--card-bg);
      border: 1px solid var(--glass-border);
      border-radius: 20px;
      padding: 1.5rem;
      display: flex; gap: 0.5rem; flex-direction: column;
    }
    .label { font-size: 0.8rem; text-transform: uppercase; color: var(--muted-text); }
    .value { font-size: 1.8rem; font-weight: 800; color: var(--text-color); }
    
    .dashboard-middle-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1.5rem; }
    @media (max-width: 768px) { .dashboard-middle-grid { grid-template-columns: 1fr; } }

    .budget-section, .insights-section { padding: 1.5rem; border-radius: 24px; }
    .budget-header { display: flex; justify-content: space-between; align-items: center; }
    .budget-input input {
      background: var(--input-bg); border: 1px solid var(--input-border);
      color: var(--text-color); padding: 0.4rem; border-radius: 8px; width: 80px; text-align: center;
    }
    .progress-bar { height: 12px; background: var(--input-bg); border-radius: 6px; overflow: hidden; margin: 1rem 0; }
    .progress-fill { height: 100%; transition: width 0.5s ease; }
    .budget-stats { display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--muted-text); }

    .insight-list { display: flex; flex-direction: column; gap: 1rem; }
    .insight-item { display: flex; align-items: center; gap: 1rem; padding: 0.8rem; border-radius: 12px; background: rgba(0,0,0,0.02); }
    [data-theme='dark'] .insight-item { background: rgba(255,255,255,0.02); }
    .insight-icon { width: 24px; height: 24px; }
    .insight-icon.trend { color: var(--secondary); }
    .insight-icon.danger { color: var(--danger); }
    .insight-icon.info { color: var(--primary); }
    .insight-content p { font-size: 0.9rem; font-weight: 600; margin: 0; }
    .insight-content small { font-size: 0.75rem; color: var(--muted-text); }

    .main-stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    @media (max-width: 768px) { .main-stats-grid { grid-template-columns: 1fr; } }

    .chart-container { padding: 1.5rem; border-radius: 24px; }
    .canvas-wrapper { position: relative; height: 220px; width: 100%; }
    h3 { margin-bottom: 1.2rem; color: var(--text-color); font-weight: 700; font-size: 1rem; }

    .category-summary { padding: 1.5rem; border-radius: 24px; }
    .category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1rem; }
    .category-card {
      padding: 1rem; border-radius: 16px; background: var(--input-bg);
      border: 1px solid var(--glass-border); display: flex; flex-direction: column; gap: 0.5rem;
    }
    .cat-header { display: flex; align-items: center; gap: 0.6rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; }
    .cat-header .name { font-size: 0.85rem; font-weight: 600; }
    .cat-value { display: flex; justify-content: space-between; align-items: baseline; }
    .cat-value .amount { font-family: 'JetBrains Mono'; font-weight: 700; font-size: 1rem; }
    .cat-value .percentage { font-size: 0.75rem; color: var(--muted-text); }
  `]
})
export class DashboardComponent implements AfterViewInit {
  expenseService = inject(ExpenseService);
  pieCanvas = viewChild<ElementRef<HTMLCanvasElement>>('pieCanvas');
  trendCanvas = viewChild<ElementRef<HTMLCanvasElement>>('trendCanvas');
  
  pieChart: Chart | undefined;
  trendChart: Chart | undefined;

  readonly trendingIcon = TrendingUp;
  readonly alertIcon = AlertCircle;
  readonly infoIcon = Info;

  categoryTotals = computed(() => {
    const expenses = this.expenseService.expenses();
    const totals = Object.values(Category).map(cat => {
      const total = expenses
        .filter(e => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        category: cat,
        total,
        color: CATEGORY_COLORS[cat]
      };
    }).filter(item => item.total > 0)
      .sort((a, b) => b.total - a.total);
    return totals;
  });

  constructor() {
    effect(() => {
      const expenses = this.expenseService.expenses();
      this.updateCharts(expenses);
    });
  }

  ngAfterViewInit() {
    this.initCharts();
  }

  getProgressColor() {
    const progress = this.expenseService.budgetProgress();
    if (progress < 70) return '#4ade80';
    if (progress < 90) return '#facc15';
    return '#f87171';
  }

  private initCharts() {
    const pieCtx = this.pieCanvas()?.nativeElement.getContext('2d');
    const trendCtx = this.trendCanvas()?.nativeElement.getContext('2d');
    
    if (pieCtx) {
      this.pieChart = new Chart(pieCtx, {
        type: 'doughnut',
        data: { labels: [], datasets: [{ data: [], backgroundColor: Object.values(CATEGORY_COLORS), borderWidth: 0 }] },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '70%',
          plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', padding: 10, cornerRadius: 8 } }
        }
      });
    }

    if (trendCtx) {
      this.trendChart = new Chart(trendCtx, {
        type: 'bar',
        data: { labels: [], datasets: [{ label: 'Spending', data: [], backgroundColor: '#3b82f6', borderRadius: 6 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { 
            y: { beginAtZero: true, grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } },
            x: { grid: { display: false }, ticks: { color: '#64748b', font: { size: 10 } } }
          }
        }
      });
    }

    this.updateCharts(this.expenseService.expenses());
  }

  private updateCharts(expenses: any[]) {
    if (this.pieChart) {
      const dataMap = expenses.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
      }, {} as Record<string, number>);

      this.pieChart.data.labels = Object.values(Category);
      this.pieChart.data.datasets[0].data = Object.values(Category).map(cat => dataMap[cat] || 0);
      this.pieChart.update();
    }

    if (this.trendChart) {
      const trends = this.expenseService.monthlyTrends();
      this.trendChart.data.labels = trends.map(t => t.month);
      this.trendChart.data.datasets[0].data = trends.map(t => t.total);
      this.trendChart.update();
    }
  }
}
