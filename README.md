# 💰 SpendWise - Personal Expense Tracker

SpendWise is a premium, high-performance Single-Page Application (SPA) designed for personal finance tracking. Built as a practice project to master modern **Angular** patterns, it combines a sleek, glassmorphic design with powerful financial management tools.

## ✨ Key Features

### 📊 Financial Dashboard
- **Real-time Metrics**: Instantly view total expenses, transaction count, and your single highest expense.
- **Smart Insights Engine**: Automated analysis of your spending habits, identifying top categories and providing budget warnings.
- **Visual Analytics**: Interactive Doughnut and Bar charts (via Chart.js) for categorical breakdowns and 6-month spending trends.

### 💸 Expense Management
- **Full CRUD**: Add, edit, and delete expenses with a reactive, validated form.
- **Advanced Filtering**: Live search by description, category filtering, and date range selection.
- **Multi-column Sorting**: Sort your expense list by date, amount, category, or description.
- **Data Safety**: Custom in-UI confirmation flows for deletions and data clearing.

### 🛡️ Budgeting & Tracking
- **Monthly Budgeting**: Set a custom limit and monitor your progress with a dynamic, color-coded progress bar (Green → Yellow → Red).
- **Proportional Breakdown**: See exactly what percentage of your total budget each category occupies.

### 🌍 Global Customization
- **Currency Switcher**: Toggle between **USD, EUR, GBP, MWK, and JPY**. Every value in the app updates instantly.
- **Theme Management**: Seamless **Light and Dark mode** toggle with glassmorphic design tokens.
- **Persistence**: All data, including expenses, budget, currency, and theme preferences, are persisted in `localStorage`.

### 📂 Portability
- **CSV Export**: Export your filtered expense data to a CSV file for external accounting or records.

---

## 🛠️ Tech Stack

- **Core**: Angular 21 (Standalone Components)
- **State Management**: Angular Signals (`signal`, `computed`, `effect`)
- **Data Visualization**: Chart.js
- **Icons**: Lucide Angular
- **Styling**: Vanilla CSS with modern CSS Variables and Glassmorphism
- **Storage**: LocalStorage API

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [npm](https://www.npmjs.com/) (v9.0.0 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/spendwise-expense-tracker.git
   cd spendwise-expense-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```
   Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

---

## 📝 Practice Project Note
This project was developed as a deep dive into:
- **Angular Standalone Architecture**: Eliminating NgModules for a leaner codebase.
- **Signal-based Reactivity**: Implementing a high-performance, predictable state management system without external libraries.
- **Responsive Modern Design**: Utilizing CSS variables and glassmorphism to create a premium-feel UI that works across light and dark modes.

---

&copy; 2026 SpendWise. Built with precision and modern Angular.
