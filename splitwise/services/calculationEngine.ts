
import { Expense, User, Debt, Split } from '../types';

export type SplitMode = 'equal' | 'deduction' | 'percentage';

/**
 * Enhanced Split Logic supporting multiple modes
 */
export const calculateSplits = (
  mode: SplitMode,
  totalAmount: number,
  sharedMemberIds: string[],
  fixedSplits: { userId: string, amount: number }[] = [], // For Deduction
  percentageSplits: { userId: string, percentage: number }[] = [] // For Percentage
): Split[] => {
  const allSplits: Split[] = [];

  switch (mode) {
    case 'equal': {
      const perPerson = sharedMemberIds.length > 0 ? totalAmount / sharedMemberIds.length : 0;
      sharedMemberIds.forEach(id => {
        allSplits.push({ userId: id, amount: perPerson, type: 'shared' });
      });
      break;
    }

    case 'deduction': {
      const totalFixed = fixedSplits.reduce((acc, curr) => acc + curr.amount, 0);
      const remaining = Math.max(0, totalAmount - totalFixed);
      const sharedAmount = sharedMemberIds.length > 0 ? remaining / sharedMemberIds.length : 0;

      // Map to track combined totals
      const totals: Record<string, number> = {};

      fixedSplits.forEach(fs => {
        totals[fs.userId] = (totals[fs.userId] || 0) + fs.amount;
      });

      sharedMemberIds.forEach(id => {
        totals[id] = (totals[id] || 0) + sharedAmount;
      });

      Object.entries(totals).forEach(([userId, amount]) => {
        allSplits.push({ userId, amount, type: 'fixed' });
      });
      break;
    }

    case 'percentage': {
      percentageSplits.forEach(ps => {
        const amount = (totalAmount * ps.percentage) / 100;
        allSplits.push({ userId: ps.userId, amount, type: 'fixed' });
      });
      break;
    }
  }

  return allSplits;
};

/**
 * Simplifies debts within a group.
 */
export const getSimplifiedDebts = (expenses: Expense[], members: User[], commonFundBalance: number): Debt[] => {
  const balances: Record<string, number> = {};
  members.forEach(m => (balances[m.id] = 0));

  expenses.forEach(exp => {
    if (exp.payerId !== 'COMMON_FUND') {
      const payerId = exp.payerId;
      exp.splits.forEach(split => {
        if (split.userId !== payerId) {
          balances[split.userId] -= split.amount;
          balances[payerId] += split.amount;
        }
      });
    }
  });

  const debtors = Object.keys(balances)
    .filter(id => balances[id] < -0.01)
    .sort((a, b) => balances[a] - balances[b]);
  const creditors = Object.keys(balances)
    .filter(id => balances[id] > 0.01)
    .sort((a, b) => balances[b] - balances[a]);

  const debts: Debt[] = [];
  let i = 0;
  let j = 0;
  const dBal = { ...balances };

  while (i < debtors.length && j < creditors.length) {
    const debtorId = debtors[i];
    const creditorId = creditors[j];
    const amount = Math.min(-dBal[debtorId], dBal[creditorId]);
    debts.push({ from: debtorId, to: creditorId, amount });
    dBal[debtorId] += amount;
    dBal[creditorId] -= amount;
    if (Math.abs(dBal[debtorId]) < 0.01) i++;
    if (Math.abs(dBal[creditorId]) < 0.01) j++;
  }

  return debts;
};

export const getMemberSpending = (expenses: Expense[], members: User[]) => {
  const spending: Record<string, number> = {};
  members.forEach(m => (spending[m.id] = 0));
  expenses.forEach(exp => {
    exp.splits.forEach(split => {
      spending[split.userId] += split.amount;
    });
  });
  return spending;
};

export const getCategoryStats = (expenses: Expense[]) => {
  const stats: Record<string, number> = {};
  expenses.forEach(exp => {
    stats[exp.categoryEmoji] = (stats[exp.categoryEmoji] || 0) + exp.totalAmount;
  });
  return Object.entries(stats).map(([emoji, value]) => ({ name: emoji, value }));
};
