
import React, { useState } from 'react';
import { Group, User } from '../types';
import { Save, UserPlus, Globe, Edit2 } from 'lucide-react';

interface SettingsProps {
  group: Group;
  onUpdateGroup: (group: Group) => void;
}

const Settings: React.FC<SettingsProps> = ({ group, onUpdateGroup }) => {
  const [name, setName] = useState(group.name);
  const [currency, setCurrency] = useState(group.currency);

  const handleSave = () => {
    onUpdateGroup({ ...group, name, currency });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold text-slate-800 px-1">Settings</h2>

      {/* General Settings */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
          <Globe size={16} /> Basic Info
        </h3>
        
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400">Group Name</label>
          <input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-400">Default Currency</label>
          <select 
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          >
            <option value="TWD">TWD (新台幣 NT$)</option>
            <option value="CNY">CNY (人民幣 ¥)</option>
            <option value="HKD">HKD (港幣 HK$)</option>
            <option value="JPY">JPY (日圓 ¥)</option>
            <option value="KRW">KRW (韓元 ₩)</option>
            <option value="USD">USD (美元 $)</option>
            <option value="EUR">EUR (歐元 €)</option>
            <option value="GBP">GBP (英鎊 £)</option>
            <option value="CAD">CAD (加幣 C$)</option>
            <option value="AUD">AUD (澳元 A$)</option>
            <option value="SGD">SGD (新幣 S$)</option>
            <option value="CHF">CHF (瑞士法郎 Fr)</option>
          </select>
        </div>

        <button 
          onClick={handleSave}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm shadow-md hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <Save size={18} /> Save Changes
        </button>
      </div>

      {/* Member Management */}
      <section className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Group Members</h3>
          <button className="text-indigo-600 font-bold text-xs flex items-center gap-1">
            <UserPlus size={14} /> Add Member
          </button>
        </div>
        
        <div className="space-y-2">
          {group.members.map((member) => (
            <div key={member.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-xl shadow-inner">
                  {member.emoji}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{member.nickname}</p>
                  <p className="text-[10px] text-slate-400 font-medium italic">Adventurer</p>
                </div>
              </div>
              <button className="p-2 text-slate-300 hover:text-indigo-500 transition-colors">
                <Edit2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Advanced Logic Intro */}
      <div className="bg-slate-800 p-6 rounded-3xl text-white">
        <h4 className="font-bold mb-2">💡 Pro Tip</h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          Use the <strong>"Deduction Method"</strong> when adding expenses to split specific items (like extra drinks) before sharing the rest!
        </p>
      </div>
    </div>
  );
};

export default Settings;
