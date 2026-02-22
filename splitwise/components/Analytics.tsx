
import React, { useMemo } from 'react';
import { Expense, User } from '../types';
import { getCategoryStats, getMemberSpending } from '../services/calculationEngine';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  BarChart, Bar
} from 'recharts';
import { format, startOfDay } from 'date-fns';

interface AnalyticsProps {
  expenses: Expense[];
  members: User[];
  myUserId: string;
}

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD', '#D4A5A5', '#9B59B6'];

const Analytics: React.FC<AnalyticsProps> = ({ expenses, members, myUserId }) => {
  const categoryData = getCategoryStats(expenses);
  const spendingData = getMemberSpending(expenses, members);
  
  // Calculate daily totals for line chart
  const dailyData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(e => {
      const date = format(e.timestamp, 'MM/dd');
      map[date] = (map[date] || 0) + e.totalAmount;
    });
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, total]) => ({ date, total }));
  }, [expenses]);

  // Contribution data (Paid vs Used)
  const contributionData = useMemo(() => {
    return members.map(m => {
      const totalPaid = expenses
        .filter(e => e.payerId === m.id)
        .reduce((sum, e) => sum + e.totalAmount, 0);
      const totalUsed = spendingData[m.id] || 0;
      return {
        name: m.nickname,
        paid: totalPaid,
        used: totalUsed,
        emoji: m.emoji
      };
    }).sort((a, b) => b.paid - a.paid);
  }, [expenses, members, spendingData]);

  const myTotalSpent = spendingData[myUserId] || 0;
  const groupTotal = expenses.reduce((a, b) => a + b.totalAmount, 0);

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-end px-1">
        <h2 className="text-xl font-bold text-slate-800">Trip Insights</h2>
        <div className="text-right">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">My Total Spend</p>
          <p className="text-2xl font-black text-indigo-600">${myTotalSpent.toFixed(0)}</p>
        </div>
      </div>

      {/* Spending Curve */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-500 mb-6 uppercase tracking-wider">Spending Curve 📈</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Line type="monotone" dataKey="total" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-4 text-[10px] text-center text-slate-400">Total Group Spending: ${groupTotal.toFixed(0)}</p>
      </div>

      {/* Contribution Comparison */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-500 mb-6 uppercase tracking-wider">Payer vs User Ratio ⚖️</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={contributionData} margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#64748b'}} />
              <Tooltip />
              <Legend verticalAlign="top" height={36}/>
              <Bar dataKey="paid" name="Paid Out" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={12} />
              <Bar dataKey="used" name="Consumed" fill="#e2e8f0" radius={[0, 4, 4, 0]} barSize={12} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <h3 className="text-sm font-bold text-slate-500 mb-4 uppercase tracking-wider">By Category 🍱</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
