
import React, { useState, useEffect, useMemo } from 'react';
import { User, Group, Expense, Debt } from './types';
import { getSimplifiedDebts } from './services/calculationEngine';
import Overview from './components/Overview';
import Timeline from './components/Timeline';
import Analytics from './components/Analytics';
import Settings from './components/Settings';
import AddExpenseModal from './components/AddExpenseModal';
import SideDrawer from './components/SideDrawer';
import { Plus, Home, Clock, PieChart, Settings as SettingsIcon, Menu } from 'lucide-react';

const DEFAULT_MEMBERS: User[] = [
  { id: '1', nickname: 'Alex (Me)', emoji: '🦁', color: '#FF6B6B' },
  { id: '2', nickname: 'Bella', emoji: '🥑', color: '#4ECDC4' },
  { id: '3', nickname: 'Charlie', emoji: '🦊', color: '#FFE66D' },
];

const INITIAL_GROUPS: Group[] = [
  {
    id: 'g1',
    name: 'Tokyo Trip 2024 🇯🇵',
    commonFundBalance: 500,
    members: DEFAULT_MEMBERS,
    currency: 'TWD',
    expenses: [
      {
        id: 'e1',
        title: 'Shibuya Dinner',
        totalAmount: 1200,
        currency: 'TWD',
        payerId: '1',
        categoryEmoji: '🍜',
        timestamp: Date.now() - 172800000,
        splits: DEFAULT_MEMBERS.map(m => ({ userId: m.id, amount: 400, type: 'shared' }))
      }
    ]
  }
];

const App: React.FC = () => {
  const [groups, setGroups] = useState<Group[]>(INITIAL_GROUPS);
  const [currentGroupId, setCurrentGroupId] = useState<string>(INITIAL_GROUPS[0].id);
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'analytics' | 'settings'>('overview');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    
    const saved = localStorage.getItem('ts_all_groups');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setGroups(parsed);
        if (parsed.length > 0) setCurrentGroupId(parsed[0].id);
      } catch (e) { console.error("Failed to load state", e); }
    }
    
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ts_all_groups', JSON.stringify(groups));
  }, [groups]);

  const currentGroup = useMemo(() => 
    groups.find(g => g.id === currentGroupId) || groups[0],
    [groups, currentGroupId]
  );

  const simplifiedDebts = useMemo(() => 
    getSimplifiedDebts(currentGroup.expenses, currentGroup.members, currentGroup.commonFundBalance),
    [currentGroup]
  );

  const handleAddExpense = (newExpense: Expense) => {
    setGroups(prev => prev.map(g => 
      g.id === currentGroupId ? { ...g, expenses: [newExpense, ...g.expenses] } : g
    ));
    setIsAddModalOpen(false);
  };

  const handleUpdateGroup = (updatedGroup: Group) => {
    setGroups(prev => prev.map(g => g.id === updatedGroup.id ? updatedGroup : g));
  };

  const handleCreateGroup = (name: string) => {
    const newGroup: Group = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      commonFundBalance: 0,
      members: DEFAULT_MEMBERS,
      currency: 'TWD',
      expenses: []
    };
    setGroups(prev => [...prev, newGroup]);
    setCurrentGroupId(newGroup.id);
    setIsDrawerOpen(false);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen pb-24 relative bg-slate-50 overflow-x-hidden">
      <SideDrawer 
        isOpen={isDrawerOpen} 
        onClose={() => setIsDrawerOpen(false)} 
        groups={groups}
        currentGroupId={currentGroupId}
        onSelectGroup={(id) => { setCurrentGroupId(id); setIsDrawerOpen(false); }}
        onCreateGroup={handleCreateGroup}
      />

      {/* Header */}
      <header className="px-6 pt-8 pb-4 bg-white border-b border-slate-100 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="p-2 hover:bg-slate-50 rounded-xl text-slate-600 transition-colors"
          >
            <Menu size={24} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 truncate max-w-[150px]">{currentGroup.name}</h1>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                {isOnline ? 'Cloud Sync Active' : 'Offline Mode Enabled'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold border border-amber-200">
            💰 {currentGroup.currency} {currentGroup.commonFundBalance}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-6">
        {activeTab === 'overview' && <Overview group={currentGroup} debts={simplifiedDebts} expenses={currentGroup.expenses} />}
        {activeTab === 'timeline' && <Timeline expenses={currentGroup.expenses} members={currentGroup.members} />}
        {activeTab === 'analytics' && <Analytics expenses={currentGroup.expenses} members={currentGroup.members} myUserId="1" />}
        {activeTab === 'settings' && <Settings group={currentGroup} onUpdateGroup={handleUpdateGroup} />}
      </main>

      {/* Bottom Navigation with Integrated Add Button */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-100 px-4 py-3 flex justify-between items-center tab-shadow z-40">
        <NavButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon={<Home size={22} />} label="Overview" />
        <NavButton active={activeTab === 'timeline'} onClick={() => setActiveTab('timeline')} icon={<Clock size={22} />} label="Records" />
        
        {/* Central Add Button */}
        <div className="relative -top-4">
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-xl shadow-indigo-200 hover:scale-110 active:scale-95 transition-all"
          >
            <Plus size={28} strokeWidth={3} />
          </button>
        </div>

        <NavButton active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={<PieChart size={22} />} label="Stats" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<SettingsIcon size={22} />} label="Settings" />
      </nav>

      {isAddModalOpen && (
        <AddExpenseModal 
          onClose={() => setIsAddModalOpen(false)} 
          onSubmit={handleAddExpense}
          group={currentGroup}
        />
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-colors min-w-[64px] ${active ? 'text-indigo-600' : 'text-slate-400'}`}>
    {icon}
    <span className="text-[10px] font-bold">{label}</span>
  </button>
);

export default App;
