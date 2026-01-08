
import React, { useState } from 'react';
import { ChecklistItem, Category, CATEGORY_LABELS, CATEGORY_COLORS, DAYS_SHORT } from '../types';
import { Trash2, Plus, Edit2, Check, X, CalendarDays } from 'lucide-react';

interface Props {
  category: Category;
  items: ChecklistItem[];
  onToggleDay: (itemId: string, dayIndex: number) => void;
  onAddItem: (category: Category, title: string, activeDays: boolean[]) => void;
  onDeleteItem: (itemId: string) => void;
  onEditItem: (itemId: string, newTitle: string, activeDays: boolean[]) => void;
}

const ChecklistSection: React.FC<Props> = ({ 
  category, 
  items, 
  onToggleDay, 
  onAddItem, 
  onDeleteItem,
  onEditItem 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newActiveDays, setNewActiveDays] = useState<boolean[]>(new Array(7).fill(true));
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editActiveDays, setEditActiveDays] = useState<boolean[]>(new Array(7).fill(true));

  const handleAdd = () => {
    if (newItemTitle.trim()) {
      onAddItem(category, newItemTitle.trim(), newActiveDays);
      setNewItemTitle('');
      setNewActiveDays(new Array(7).fill(true));
      setIsAdding(false);
    }
  };

  const handleToggleNewActiveDay = (idx: number) => {
    const updated = [...newActiveDays];
    updated[idx] = !updated[idx];
    setNewActiveDays(updated);
  };

  const handleStartEdit = (item: ChecklistItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditActiveDays([...item.activeDays]);
  };

  const handleSaveEdit = () => {
    if (editTitle.trim() && editingId) {
      onEditItem(editingId, editTitle.trim(), editActiveDays);
      setEditingId(null);
    }
  };

  const color = CATEGORY_COLORS[category];

  return (
    <div className="glass-card rounded-2xl p-6 mb-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className={`text-xl font-bold text-${color}-400`}>
          {CATEGORY_LABELS[category]}
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`p-2 rounded-full bg-${color}-500/10 hover:bg-${color}-500/20 text-${color}-400 transition-all`}
        >
          <Plus size={20} />
        </button>
      </div>

      {isAdding && (
        <div className="mb-6 p-4 bg-slate-900/40 rounded-xl border border-slate-800 animate-in fade-in slide-in-from-top-2">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            placeholder="Tugas baru (Contoh: Lari Pagi)"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 mb-3"
          />
          <div className="mb-4">
            <p className="text-[10px] text-slate-500 uppercase font-bold mb-2 flex items-center gap-1">
              <CalendarDays size={10} /> Pilih Hari Aktif
            </p>
            <div className="flex justify-between gap-1">
              {DAYS_SHORT.map((day, idx) => (
                <button
                  key={idx}
                  onClick={() => handleToggleNewActiveDay(idx)}
                  className={`flex-1 py-1 rounded text-[10px] font-bold transition-all ${
                    newActiveDays[idx] ? `bg-${color}-500 text-white` : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} className={`flex-1 py-2 bg-${color}-600 rounded-lg text-sm font-semibold hover:bg-${color}-500 transition-colors`}>
              Tambahkan
            </button>
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 bg-slate-800 rounded-lg text-sm text-slate-400">
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {items.length === 0 ? (
          <p className="text-slate-500 text-sm italic">Belum ada item di kategori ini.</p>
        ) : (
          items.map(item => (
            <div key={item.id} className="group border-b border-slate-800 pb-4 last:border-0 last:pb-0">
              <div className="flex justify-between items-start mb-3">
                {editingId === item.id ? (
                  <div className="w-full space-y-3 mr-4">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm"
                    />
                    <div className="flex justify-between gap-1">
                      {DAYS_SHORT.map((day, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            const updated = [...editActiveDays];
                            updated[idx] = !updated[idx];
                            setEditActiveDays(updated);
                          }}
                          className={`flex-1 py-1 rounded text-[10px] font-bold ${
                            editActiveDays[idx] ? `bg-${color}-500 text-white` : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                       <button onClick={handleSaveEdit} className="text-emerald-500 flex items-center gap-1 text-xs"><Check size={14} /> Simpan</button>
                       <button onClick={() => setEditingId(null)} className="text-rose-500 flex items-center gap-1 text-xs"><X size={14} /> Batal</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-medium">{item.title}</span>
                    <span className="text-[10px] text-slate-500">
                      {item.activeDays.filter(Boolean).length} hari/minggu
                    </span>
                  </div>
                )}
                
                {editingId !== item.id && (
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleStartEdit(item)} className="text-slate-500 hover:text-slate-300">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => onDeleteItem(item.id)} className="text-rose-500/50 hover:text-rose-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {DAYS_SHORT.map((day, idx) => {
                  const isActive = item.activeDays[idx];
                  const isDone = item.completedDays[idx];
                  
                  return (
                    <div key={idx} className={`flex flex-col items-center gap-1 ${!isActive ? 'opacity-30' : ''}`}>
                      <span className="text-[10px] text-slate-500 uppercase tracking-tighter">{day}</span>
                      <button
                        onClick={() => isActive && onToggleDay(item.id, idx)}
                        disabled={!isActive}
                        className={`w-full aspect-square rounded-lg flex items-center justify-center transition-all ${
                          isDone 
                            ? `bg-${color}-500 shadow-lg shadow-${color}-500/20 text-white` 
                            : isActive 
                              ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700/50' 
                              : 'bg-slate-900 cursor-not-allowed'
                        }`}
                      >
                        {isDone && <Check size={14} strokeWidth={4} />}
                        {!isActive && <div className="w-1 h-1 rounded-full bg-slate-700" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChecklistSection;
