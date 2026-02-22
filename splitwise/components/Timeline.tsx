
import React from 'react';
import { Expense, User } from '../types';
import { format } from 'date-fns';

interface TimelineProps {
  expenses: Expense[];
  members: User[];
}

const Timeline: React.FC<TimelineProps> = ({ expenses, members }) => {
  const sortedExpenses = [...expenses].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800 px-1">Activity Log</h2>
      
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />

        <div className="space-y-8">
          {sortedExpenses.length === 0 ? (
            <div className="text-center py-20 text-slate-400">No expenses recorded yet.</div>
          ) : (
            sortedExpenses.map((expense) => {
              const payer = members.find(m => m.id === expense.payerId);
              const payerEmoji = expense.payerId === 'COMMON_FUND' ? '💰' : (payer?.emoji || '👤');
              const payerName = expense.payerId === 'COMMON_FUND' ? 'Common Fund' : (payer?.nickname || 'Unknown');

              return (
                <div key={expense.id} className="relative pl-14 group">
                  {/* Timeline dot */}
                  <div className="absolute left-4 top-1 w-4 h-4 rounded-full border-4 border-white bg-indigo-500 shadow-sm z-10" />
                  
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group-hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{expense.categoryEmoji}</span>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{expense.title}</h4>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {format(expense.timestamp, 'MMM d, h:mm a')}
                          </p>
                        </div>
                      </div>
                      <span className="text-lg font-black text-slate-900">${expense.totalAmount.toFixed(1)}</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs">
                          {payerEmoji}
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Paid by {payerName}</span>
                      </div>
                      <div className="flex -space-x-2">
                        {expense.splits.map((s, idx) => {
                          const m = members.find(u => u.id === s.userId);
                          return (
                            <div key={idx} className="w-5 h-5 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] shadow-sm">
                              {m?.emoji}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
