
import React, { useState } from 'react';
import { Group } from '../types';
import { X, Plus, Users, ChevronRight } from 'lucide-react';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  groups: Group[];
  currentGroupId: string;
  onSelectGroup: (id: string) => void;
  onCreateGroup: (name: string) => void;
}

const SideDrawer: React.FC<SideDrawerProps> = ({ isOpen, onClose, groups, currentGroupId, onSelectGroup, onCreateGroup }) => {
  const [newGroupName, setNewGroupName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative w-72 h-full bg-white shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">My Trips</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {groups.map(group => (
            <button
              key={group.id}
              onClick={() => onSelectGroup(group.id)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                group.id === currentGroupId 
                  ? 'bg-indigo-50 border border-indigo-100' 
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                  group.id === currentGroupId ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  ✈️
                </div>
                <div className="text-left">
                  <p className={`text-sm font-bold ${group.id === currentGroupId ? 'text-indigo-900' : 'text-slate-700'}`}>
                    {group.name}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {group.members.length} members • {group.expenses.length} records
                  </p>
                </div>
              </div>
              {group.id === currentGroupId && <ChevronRight size={16} className="text-indigo-400" />}
            </button>
          ))}
        </div>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Start New Trip</p>
            <div className="flex gap-2">
              <input 
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Trip name..."
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button 
                onClick={() => { if(newGroupName) { onCreateGroup(newGroupName); setNewGroupName(''); } }}
                className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SideDrawer;
