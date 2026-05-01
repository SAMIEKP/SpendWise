export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Housing = 'Housing',
  Health = 'Health',
  Entertainment = 'Entertainment',
  Shopping = 'Shopping',
  Other = 'Other'
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string; // ISO format: YYYY-MM-DD
}

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.Food]: '#FF6384',
  [Category.Transport]: '#36A2EB',
  [Category.Housing]: '#FFCE56',
  [Category.Health]: '#4BC0C0',
  [Category.Entertainment]: '#9966FF',
  [Category.Shopping]: '#FF9F40',
  [Category.Other]: '#C9CBCF'
};
