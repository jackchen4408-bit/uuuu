import React, { useState, useMemo } from 'react';
import { Group, Expense, User, Split } from '../types';
import { calculateSplits, SplitMode } from '../services/calculationEngine';
import { X, Check, Calculator, Scale, Percent, MinusCircle } from 'lucide-react';

interface AddExpenseModalProps {
  onClose: () => void;
  onSubmit: (expense: Expense) => void;
  group: Group;
}

const CATEGORIES = [
  { emoji: '🍜', label: 'Food' },
  { emoji: '🚕', label: 'Transport' },
  { emoji: '🏨', label: 'Stay' },
  { emoji: '🎟️', label: 'Tickets' },
  { emoji: '🛍️', label: 'Shopping' },
  { emoji: '☕', label: 'Cafe' },
];

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ onClose, onSubmit, group }) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState(CATEGORIES[0].emoji);
  const [payerId, setPayerId] = useState<string | 'COMMON_FUND'>(group.members[0].id);
  
  // Splitting Mode
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  
  // Shared state for all modes
  const [sharedMemberIds, setSharedMemberIds] = useState<string[]>(group.members.map(m => m.id));
  
  // Deduction specific
  const [fixedSplits, setFixedSplits] = useState<{ userId: string, amount: number }[]>([]);
  
  // Percentage specific
  const [percentages, setPercentages] = useState<Record<string, number>>(
    group.members.reduce((acc, m) => ({ ...acc, [m.id]: 0 }), {})
  );

  // Fix: Explicitly cast Object.values to number[] to avoid operator '+' unknown errors
  const totalPercentage = useMemo(() => 
    (Object.values(percentages) as number[]).reduce((a: number, b: number) => a + b, 0),
    [percentages]
  );

  const toggleSharedMember = (id: string) => {
    setSharedMemberIds(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const handleFixedAmountChange = (userId: string, val: string) => {
    const num = parseFloat(val) || 0;
    setFixedSplits(prev => {
      const filtered = prev.filter(f => f.userId !== userId);
      if (num === 0) return filtered;
      return [...filtered, { userId, amount: num }];
    });
  };

  const handlePercentageChange = (userId: string, val: string) => {
    const num = Math.min(100, Math.max(0, parseFloat(val) || 0));
    setPercentages(prev => ({ ...prev, [userId]: num }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalAmount = parseFloat(amount);
    if (!totalAmount || !title) return;

    if (splitMode === 'percentage' && totalPercentage !== 100) {
      alert("Percentages must add up to exactly 100%");
      return;
    }

    // Fix: Explicitly cast Object.entries to ensure 'percentage' is treated as a number
    const percentageArray = (Object.entries(percentages) as [string, number][])
      .filter(([_, p]) => p > 0)
      .map(([userId, percentage]) => ({ userId, percentage }));

    const finalSplits = calculateSplits(
      splitMode, 
      totalAmount, 
      sharedMemberIds, 
      fixedSplits, 
      percentageArray
    );

    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      totalAmount,
      currency: group.currency,
      payerId,
      categoryEmoji: category,
      timestamp: Date.now(),
      splits: finalSplits,
    };

    onSubmit(newExpense);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white rounded-t-[32px] sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300 max-h-[90vh] flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 pb-2 flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Add Expense</h2>
            <button type="button" onClick={onClose} className="p-2 bg-slate-50 rounded-full text-slate-400">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
            {/* Main Input */}
            <div className="flex gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-3xl border border-slate-100 flex-shrink-0">
                {category}
              </div>
              <div className="flex-1 space-y-1">
                <input 
                  autoFocus
                  placeholder="What was this for?"
                  className="w-full text-lg font-bold placeholder:text-slate-300 outline-none"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <div className="flex items-center gap-1">
                  <span className="text-slate-400 font-black text-2xl">$</span>
                  <input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="text-4xl font-black text-indigo-600 outline-none w-full"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => setCategory(cat.emoji)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${category === cat.emoji ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>

            {/* Payer Selection */}
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Who paid?</p>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {group.members.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayerId(m.id)}
                    className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${payerId === m.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-white text-slate-500'}`}
                  >
                    <span className="text-lg">{m.emoji}</span>
                    <span className="text-xs font-bold truncate">{m.nickname}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPayerId('COMMON_FUND')}
                  className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all ${payerId === 'COMMON_FUND' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-slate-100 bg-white text-slate-500'}`}
                >
                  <span className="text-lg">💰</span>
                  <span className="text-xs font-bold">Common Fund</span>
                </button>
              </div>
            </div>

            {/* Split Mode Selector */}
            <div className="space-y-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Calculator size={12} /> Split Mode
              </p>
              
              <div className="flex p-1 bg-slate-100 rounded-xl">
                <button 
                  type="button"
                  onClick={() => setSplitMode('equal')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${splitMode === 'equal' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  <Scale size={14} /> Equal
                </button>
                <button 
                  type="button"
                  onClick={() => setSplitMode('deduction')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${splitMode === 'deduction' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  <MinusCircle size={14} /> Deduction
                </button>
                <button 
                  type="button"
                  onClick={() => setSplitMode('percentage')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${splitMode === 'percentage' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  <Percent size={14} /> Percentage
                </button>
              </div>

              {/* Dynamic Split Controls */}
              <div className="bg-slate-50 p-4 rounded-2xl space-y-4 border border-slate-100">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Configuration</span>
                  {splitMode === 'percentage' && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${totalPercentage === 100 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      Total: {totalPercentage}%
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {group.members.map((m) => {
                    const isShared = sharedMemberIds.includes(m.id);
                    
                    return (
                      <div key={m.id} className="flex items-center gap-3">
                        {/* Selector (Hidden in Percentage mode) */}
                        {splitMode !== 'percentage' && (
                          <button 
                            type="button"
                            onClick={() => toggleSharedMember(m.id)}
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all flex-shrink-0 ${isShared ? 'bg-indigo-600 text-white shadow-indigo-100 shadow-lg' : 'bg-slate-200 text-slate-400'}`}
                          >
                            {isShared ? <Check size={14} /> : m.emoji}
                          </button>
                        )}
                        
                        {splitMode === 'percentage' && (
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-lg flex-shrink-0">
                            {m.emoji}
                          </div>
                        )}

                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-700">{m.nickname}</p>
                          {splitMode === 'equal' && isShared && <p className="text-[10px] text-indigo-500 font-medium italic">Paying Share</p>}
                        </div>

                        {/* Deduction Input */}
                        {splitMode === 'deduction' && (
                          <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 py-1.5 w-24 focus-within:ring-2 ring-indigo-100 transition-all">
                            <span className="text-[10px] text-slate-400 font-bold mr-1">+</span>
                            <input 
                              type="number"
                              placeholder="Extra"
                              className="w-full text-xs font-bold outline-none text-right bg-transparent"
                              value={fixedSplits.find(f => f.userId === m.id)?.amount || ''}
                              onChange={(e) => handleFixedAmountChange(m.id, e.target.value)}
                            />
                          </div>
                        )}

                        {/* Percentage Input */}
                        {splitMode === 'percentage' && (
                          <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 py-1.5 w-24 focus-within:ring-2 ring-indigo-100 transition-all">
                            <input 
                              type="number"
                              placeholder="0"
                              max="100"
                              className="w-full text-xs font-bold outline-none text-right bg-transparent"
                              value={percentages[m.id] || ''}
                              onChange={(e) => handlePercentageChange(m.id, e.target.value)}
                            />
                            <span className="text-[10px] text-slate-400 font-bold ml-1">%</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-6 pt-2 bg-white border-t border-slate-50">
            <button 
              type="submit"
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                splitMode === 'percentage' && totalPercentage !== 100 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95'
              }`}
            >
              Add Expense ✈️
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExpenseModal;