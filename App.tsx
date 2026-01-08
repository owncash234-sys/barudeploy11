
import React, { useState, useEffect, useMemo } from 'react';
import { ChecklistItem, Category, WeeklyStats } from './types';
import ChecklistSection from './components/ChecklistSection';
import PerformanceDashboard from './components/PerformanceDashboard';
import { getPerformanceInsights } from './services/geminiService';
import { exportToICS } from './services/calendarService';
import { 
  Sparkles, 
  LayoutDashboard, 
  CheckSquare, 
  BrainCircuit, 
  Activity, 
  RotateCcw, 
  Settings, 
  Menu, 
  X,
  User,
  Palette,
  Wifi,
  WifiOff,
  Calendar,
  Download,
  HardDrive,
  CheckCircle2,
  Smartphone,
  Info
} from 'lucide-react';

type View = 'dashboard' | 'checklist' | 'ai' | 'settings';

const App: React.FC = () => {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // PWA Install State
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  // Settings State
  const [userName, setUserName] = useState('User One');
  const [themeColor, setThemeColor] = useState('slate-950');
  const [lastSync, setLastSync] = useState<string>('');

  // Persistence & Online Status & PWA Prompt
  useEffect(() => {
    const savedData = localStorage.getItem('one-anti-chaos-data');
    const savedSettings = localStorage.getItem('one-anti-chaos-settings');
    
    if (savedData) setItems(JSON.parse(savedData));
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setUserName(settings.userName || 'User One');
      setThemeColor(settings.themeColor || 'slate-950');
    }

    setLastSync(new Date().toLocaleTimeString());

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Install Listener
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('one-anti-chaos-data', JSON.stringify(items));
    setLastSync(new Date().toLocaleTimeString());
  }, [items]);

  useEffect(() => {
    localStorage.setItem('one-anti-chaos-settings', JSON.stringify({ userName, themeColor }));
  }, [userName, themeColor]);

  // Calculations
  const stats = useMemo<WeeklyStats>(() => {
    const getCategoryScore = (cat: Category) => {
      const catItems = items.filter(i => i.category === cat);
      if (catItems.length === 0) return 0;
      let totalActive = 0, totalCompleted = 0;
      catItems.forEach(item => {
        item.activeDays.forEach((isActive, idx) => {
          if (isActive) {
            totalActive++;
            if (item.completedDays[idx]) totalCompleted++;
          }
        });
      });
      return totalActive === 0 ? 0 : Math.round((totalCompleted / totalActive) * 100);
    };
    const wajib = getCategoryScore('WAJIB');
    const anti = getCategoryScore('ANTI_DISTRAKSI');
    const mental = getCategoryScore('MENTAL_DIRI');
    return {
      wajibScore: wajib,
      antiDistraksiScore: anti,
      mentalDiriScore: mental,
      overallScore: Math.round((wajib + anti + mental) / 3)
    };
  }, [items]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      alert("Gunakan Chrome di Android, lalu klik titik tiga di pojok kanan atas browser dan pilih 'Instal Aplikasi'.");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false);
    }
    setDeferredPrompt(null);
  };

  // Handlers
  const handleToggleDay = (itemId: string, dayIndex: number) => {
    setItems(prev => prev.map(item => item.id === itemId ? { 
      ...item, completedDays: item.completedDays.map((c, i) => i === dayIndex ? !c : c) 
    } : item));
  };

  const handleAddItem = (category: Category, title: string, activeDays: boolean[]) => {
    const newItem: ChecklistItem = {
      id: crypto.randomUUID(),
      title,
      category,
      completedDays: new Array(7).fill(false),
      activeDays: [...activeDays],
      createdAt: Date.now()
    };
    setItems(prev => [newItem, ...prev]);
  };

  const handleDeleteItem = (itemId: string) => setItems(prev => prev.filter(i => i.id !== itemId));

  const handleEditItem = (itemId: string, newTitle: string, activeDays: boolean[]) => {
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, title: newTitle, activeDays: [...activeDays] } : i));
  };

  const handleReset = () => {
    if (confirm('Reset semua progres minggu ini?')) {
      setItems(prev => prev.map(i => ({ ...i, completedDays: new Array(7).fill(false) })));
    }
  };

  const handleExportCalendar = () => {
    if (items.length === 0) {
      alert('Tambahkan beberapa checklist terlebih dahulu!');
      return;
    }
    exportToICS(items);
  };

  const fetchAIInsights = async () => {
    setIsLoadingInsight(true);
    const insight = await getPerformanceInsights(items);
    setAiInsight(insight);
    setIsLoadingInsight(false);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'checklist', label: 'Checklist', icon: <CheckSquare size={20} /> },
    { id: 'ai', label: 'AI Insight', icon: <Sparkles size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  const themeClasses: Record<string, string> = {
    'slate-950': 'bg-slate-950',
    'zinc-950': 'bg-zinc-950',
    'stone-950': 'bg-stone-950',
    'blue-950': 'bg-blue-950',
    'emerald-950': 'bg-emerald-950',
    'rose-950': 'bg-rose-950',
  };

  return (
    <div className={`min-h-screen flex ${themeClasses[themeColor] || 'bg-slate-950'} text-slate-100 transition-colors duration-500`}>
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 glass-card border-r border-slate-800 transition-transform duration-300 lg:translate-x-0 lg:static
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <BrainCircuit size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Anti-Chaos</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`} />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-2 mt-4">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveView(item.id as View);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                  ${activeView === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}
                `}
              >
                {item.icon}
                <span className="font-semibold">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-4 mt-auto">
            <div className="bg-slate-900/50 rounded-2xl p-4 flex items-center gap-3 border border-slate-800">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400">
                <User size={20} />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{userName}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Premium Member</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 lg:hidden text-slate-400 hover:text-white"
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-bold text-slate-200 capitalize">
              {navItems.find(i => i.id === activeView)?.label}
            </h2>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExportCalendar}
              title="Ekspor ke Kalender"
              className="p-2 rounded-lg text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400 transition-all border border-transparent"
            >
              <Calendar size={18} />
            </button>
            <button 
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all border border-transparent hover:border-rose-500/20"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Reset Minggu</span>
            </button>
          </div>
        </header>

        {/* View Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-8">
          <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
            {activeView === 'dashboard' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                  <StatCard label="Skor Keseluruhan" value={`${stats.overallScore}%`} color="indigo" icon={<Activity size={20}/>} />
                  <StatCard label="Wajib" value={`${stats.wajibScore}%`} color="indigo" />
                  <StatCard label="Anti Distraksi" value={`${stats.antiDistraksiScore}%`} color="rose" />
                  <StatCard label="Mental & Diri" value={`${stats.mentalDiriScore}%`} color="emerald" />
                </div>
                <PerformanceDashboard stats={stats} />
              </>
            )}

            {activeView === 'checklist' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <ChecklistSection 
                  category="WAJIB" 
                  items={items.filter(i => i.category === 'WAJIB')}
                  onToggleDay={handleToggleDay} onAddItem={handleAddItem} onDeleteItem={handleDeleteItem} onEditItem={handleEditItem}
                />
                <ChecklistSection 
                  category="ANTI_DISTRAKSI" 
                  items={items.filter(i => i.category === 'ANTI_DISTRAKSI')}
                  onToggleDay={handleToggleDay} onAddItem={handleAddItem} onDeleteItem={handleDeleteItem} onEditItem={handleEditItem}
                />
                <ChecklistSection 
                  category="MENTAL_DIRI" 
                  items={items.filter(i => i.category === 'MENTAL_DIRI')}
                  onToggleDay={handleToggleDay} onAddItem={handleAddItem} onDeleteItem={handleDeleteItem} onEditItem={handleEditItem}
                />
              </div>
            )}

            {activeView === 'ai' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <div className="glass-card rounded-3xl p-8 border-l-4 border-l-amber-500 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                    <Sparkles size={120} className="text-amber-500" />
                  </div>
                  <div className="flex flex-col gap-6 relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center">
                        <Sparkles className="text-amber-400" size={28} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">Analisa Performa</h2>
                        <p className="text-slate-400 text-sm">Pola kebiasaan & saran optimasi</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={fetchAIInsights}
                      disabled={isLoadingInsight}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 disabled:opacity-50 transition-all shadow-xl shadow-amber-500/20 active:scale-95"
                    >
                      {isLoadingInsight ? (
                        <>
                          <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                          Menganalisa...
                        </>
                      ) : 'Mulai Analisa Sekarang'}
                    </button>

                    <div className="bg-slate-950/40 rounded-2xl p-6 text-slate-300 leading-relaxed italic border border-slate-800 min-h-[160px]">
                      {aiInsight ? (
                        <div className="whitespace-pre-wrap">{aiInsight}</div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 gap-2">
                          <Activity size={32} />
                          <p>Data performa siap untuk dievaluasi oleh Gemini AI.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeView === 'settings' && (
              <div className="max-w-2xl mx-auto space-y-6">
                {/* PWA Installation Highlight */}
                <div className="bg-indigo-600 rounded-3xl p-6 shadow-2xl shadow-indigo-500/30 flex flex-col sm:flex-row items-center gap-6 border border-indigo-400/30">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
                    <Smartphone size={32} className="text-white" />
                  </div>
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-xl font-bold text-white mb-1">Gunakan Sebagai Aplikasi</h3>
                    <p className="text-indigo-100 text-sm mb-4">Instal One Anti-Chaos di HP Anda untuk akses offline instan & tanpa bar browser.</p>
                    <button 
                      onClick={handleInstallClick}
                      className="bg-white text-indigo-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-all shadow-lg active:scale-95"
                    >
                      Instal di Perangkat
                    </button>
                  </div>
                </div>

                <div className="glass-card rounded-3xl p-8 space-y-8">
                  {/* Profile Section */}
                  <section className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-400">
                      <User size={20} /> Profil Pengguna
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-6 items-center">
                      <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center text-indigo-500 border-4 border-slate-700">
                        <User size={40} />
                      </div>
                      <div className="flex-1 space-y-3 w-full">
                        <label className="block text-xs font-bold text-slate-500 uppercase">Nama Lengkap</label>
                        <input 
                          type="text" 
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                      </div>
                    </div>
                  </section>

                  <hr className="border-slate-800" />

                  {/* Calendar Integration */}
                  <section className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-amber-400">
                      <Calendar size={20} /> Integrasi Kalender
                    </h3>
                    <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800">
                      <p className="text-sm text-slate-300 mb-4">
                        Hubungkan jadwal mingguan Anda dengan kalender device (Google, Apple, Outlook).
                      </p>
                      <button 
                        onClick={handleExportCalendar}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-700"
                      >
                        <Download size={16} /> Ekspor Jadwal ke .ics
                      </button>
                    </div>
                  </section>

                  <hr className="border-slate-800" />

                  {/* Device Storage */}
                  <section className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-blue-400">
                      <HardDrive size={20} /> Penyimpanan Device
                    </h3>
                    <div className="space-y-3">
                      <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                              <CheckCircle2 size={20} />
                           </div>
                           <div>
                              <p className="text-sm font-bold text-white">Data Tersimpan Lokal</p>
                              <p className="text-[10px] text-slate-500 uppercase">Last saved: {lastSync}</p>
                           </div>
                        </div>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold">AKTIF</span>
                      </div>
                      <div className="flex items-start gap-2 text-[10px] text-slate-500 italic bg-slate-900/30 p-3 rounded-xl border border-slate-800">
                        <Info size={14} className="shrink-0" />
                        <span>Semua data disimpan di browser HP Anda. Jika Anda menghapus cache browser, data mungkin hilang. Ekspor ke Kalender secara berkala sebagai backup jadwal.</span>
                      </div>
                    </div>
                  </section>

                  <hr className="border-slate-800" />

                  {/* App Config */}
                  <section className="space-y-4">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-emerald-400">
                      <Palette size={20} /> Personalisasi & Sistem
                    </h3>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">Warna Latar Belakang</label>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                          {Object.keys(themeClasses).map(t => (
                            <button 
                              key={t}
                              onClick={() => setThemeColor(t)}
                              className={`
                                h-10 rounded-xl border-2 transition-all
                                ${themeClasses[t]}
                                ${themeColor === t ? 'border-white scale-110' : 'border-slate-800 hover:border-slate-600'}
                              `}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-white">Status Konektivitas</p>
                          <p className="text-xs text-slate-500">Aplikasi berfungsi penuh meski offline</p>
                        </div>
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${isOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {isOnline ? <Wifi size={14}/> : <WifiOff size={14}/>}
                          {isOnline ? 'Online' : 'Offline'}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Floating Checkbox Hint for Mobile */}
      <div className="lg:hidden pointer-events-none fixed bottom-6 right-6 z-40">
        <div className="bg-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/50 pointer-events-auto active:scale-90 transition-transform" onClick={() => setActiveView('checklist')}>
           <CheckSquare size={24} />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color, icon }: { label: string, value: string, color: string, icon?: React.ReactNode }) => (
  <div className="glass-card rounded-2xl p-4 border-b-2 border-b-transparent hover:border-b-indigo-500 transition-all cursor-default group">
    <div className="flex justify-between items-center mb-1">
      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest group-hover:text-slate-400 transition-colors">{label}</span>
      {icon && <span className={`text-${color}-500/50 group-hover:text-${color}-400 transition-colors`}>{icon}</span>}
    </div>
    <div className={`text-2xl font-black text-${color}-400`}>{value}</div>
  </div>
);

export default App;
