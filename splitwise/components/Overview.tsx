
import React from 'react';
import { Group, Debt, Expense } from '../types';
import { ArrowRight, QrCode } from 'lucide-react';

interface OverviewProps {
  group: Group;
  debts: Debt[];
  expenses: Expense[];
}

const Overview: React.FC<OverviewProps> = ({ group, debts, expenses }) => {
  const myUserId = '1'; // Mock current user
  
  const todayStart = new Date().setHours(0,0,0,0);
  const myTodaySpend = expenses
    .filter(e => e.timestamp >= todayStart)
    .reduce((acc, exp) => {
      const mySplit = exp.splits.find(s => s.userId === myUserId);
      return acc + (mySplit?.amount || 0);
    }, 0);

  return (
    <div className="space-y-6">
      {/* Daily Summary */}
      <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-indigo-100 text-sm font-medium">My Today's Spending</p>
            <h2 className="text-4xl font-bold mt-1">${myTodaySpend.toFixed(2)}</h2>
          </div>
          <div className="bg-white/20 p-2 rounded-xl">
            <QrCode size={24} />
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center">
          <span className="text-sm text-indigo-100">Invite friends via QR</span>
          <button className="text-xs bg-white text-indigo-600 px-3 py-1.5 rounded-lg font-bold">Show QR</button>
        </div>
      </div>

      {/* Debt List */}
      <section>
        <h3 className="text-lg font-bold text-slate-800 mb-3 px-1">Who owes who?</h3>
        {debts.length > 0 ? (
          <div className="space-y-3">
            {debts.map((debt, idx) => {
              const fromUser = group.members.find(m => m.id === debt.from);
              const toUser = group.members.find(m => m.id === debt.to);
              return (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between hover:shadow-sm transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-slate-50">
                      {fromUser?.emoji}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">{fromUser?.nickname}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Debtor</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-center">
                    <span className="text-indigo-600 font-black text-sm">${debt.amount.toFixed(2)}</span>
                    <ArrowRight size={16} className="text-slate-300" />
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <p className="text-sm font-bold text-slate-700">{toUser?.nickname}</p>
                      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Creditor</p>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-slate-50">
                      {toUser?.emoji}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-200 text-center">
            <p className="text-slate-400 text-sm">Everyone is all settled up! 🌴</p>
          </div>
        )}
      </section>

      {/* Group Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-400 font-bold mb-1">Total Expenses</p>
          <p className="text-xl font-bold text-slate-800">${expenses.reduce((a, b) => a + b.totalAmount, 0).toLocaleString()}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-400 font-bold mb-1">Communal Balance</p>
          <p className="text-xl font-bold text-emerald-600">${group.commonFundBalance}</p>
        </div>
      </div>
    </div>
  );
};

export default Overview;
