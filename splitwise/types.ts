
export interface User {
  id: string;
  nickname: string;
  emoji: string;
  color: string;
}

export interface Split {
  userId: string;
  amount: number;
  type: 'shared' | 'fixed';
}

export interface Expense {
  id: string;
  title: string;
  totalAmount: number;
  currency: string;
  payerId: string | 'COMMON_FUND';
  categoryEmoji: string;
  timestamp: number;
  splits: Split[];
}

export interface Group {
  id: string;
  name: string;
  commonFundBalance: number;
  members: User[];
  currency: string;
  expenses: Expense[]; // Each group now owns its expenses
}

export interface Debt {
  from: string;
  to: string;
  amount: number;
}
