
import React, { useState } from 'react';
import { 
  BookOpen, 
  Package, 
  ShoppingCart, 
  Map as MapIcon, 
  BarChart3, 
  Plus, 
  Menu,
  ChevronRight,
  User,
  X,
  Settings,
  LogOut,
  Wifi,
  CloudLightning,
  Save,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { useAppState } from './store';
import { TabType } from './types';

// Tab Components
import CashBookView from './views/CashBookView';
import InventoryView from './views/InventoryView';
import POSView from './views/POSView';
import AreaMapView from './views/AreaMapView';
import ReportsView from './views/ReportsView';
import ExpensesView from './views/ExpensesView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('PDV');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const store = useAppState();

  const renderContent = () => {
    switch (activeTab) {
      case 'CAIXA': return <CashBookView store={store} />;
      case 'ESTOQUE': return <InventoryView store={store} />;
      case 'PDV': return <POSView store={store} />;
      case 'MAPA': return <AreaMapView store={store} />;
      case 'RELATORIO': return <ReportsView store={store} />;
      case 'DESPESAS': return <ExpensesView store={store} />;
      default: return <POSView store={store} />;
    }
  };

  const TabButton = ({ type, icon: Icon, label }: { type: TabType, icon: any, label: string }) => (
    <button 
      onClick={() => setActiveTab(type)}
      className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
        activeTab === type ? 'text-blue-600' : 'text-gray-400'
      }`}
    >
      <Icon size={20} className={activeTab === type ? 'animate-bounce-short' : ''} />
      <span className="text-[9px] mt-1 font-bold whitespace-nowrap">{label}</span>
    </button>
  );

  const handleProfileUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    store.updateUser({
      name: formData.get('name') as string,
      employeeId: formData.get('employeeId') as string,
      dailyGoal: Number(formData.get('dailyGoal'))
    });
    setIsProfileOpen(false);
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-[60]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShoppingCart className="text-white" size={18} />
          </div>
          <h1 className="font-bold text-lg text-gray-800 tracking-tight">VendaFácil <span className="text-blue-600 font-extrabold">PAP</span></h1>
        </div>
        <div className="flex items-center gap-3">
          {store.activeSession && (
             <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          )}
          <button 
            onClick={() => setIsProfileOpen(true)}
            className={`p-2 rounded-full transition-all ${isProfileOpen ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <User size={20} />
          </button>
        </div>
      </header>

      {/* Profile Modal */}
      {isProfileOpen && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-0 sm:px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsProfileOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="bg-gradient-to-br from-blue-600 to-blue-800 px-6 pt-8 pb-12 text-white relative">
              <button onClick={() => setIsProfileOpen(false)} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                <X size={20} />
              </button>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-xl">
                  <User size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-black">{store.user.name}</h3>
                  <p className="text-blue-100 text-xs font-bold opacity-80 uppercase tracking-widest">{store.user.employeeId}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-xl p-3 inline-flex">
                <Wifi size={14} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase tracking-tighter">Sincronização Ativa (Offline OK)</span>
              </div>
            </div>

            <div className="px-6 py-8 -mt-6 bg-white rounded-t-[2rem] relative z-10">
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="space-y-4">
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Nome do Vendedor</label>
                    <input 
                      name="name" 
                      defaultValue={store.user.name} 
                      className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">ID Funcionário</label>
                      <input 
                        name="employeeId" 
                        defaultValue={store.user.employeeId} 
                        className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800" 
                      />
                    </div>
                    <div className="relative">
                      <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Meta Diária (R$)</label>
                      <input 
                        name="dailyGoal" 
                        type="number"
                        defaultValue={store.user.dailyGoal} 
                        className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-100 hover:scale-[1.02] active:scale-95 transition-all">
                    <Save size={18} /> SALVAR ALTERAÇÕES
                  </button>
                  <button type="button" onClick={() => { localStorage.clear(); window.location.reload(); }} className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-rose-100 transition-all">
                    <LogOut size={18} /> DESCONECTAR / LIMPAR TUDO
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="max-w-md mx-auto w-full">
          {renderContent()}
        </div>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t h-16 safe-bottom flex items-center justify-around px-1 z-50 shadow-lg">
        <TabButton type="CAIXA" icon={BookOpen} label="CAIXA" />
        <TabButton type="ESTOQUE" icon={Package} label="ESTOQUE" />
        <TabButton type="PDV" icon={ShoppingCart} label="PDV" />
        <TabButton type="DESPESAS" icon={CreditCard} label="FIXOS" />
        <TabButton type="MAPA" icon={MapIcon} label="MAPA" />
        <TabButton type="RELATORIO" icon={BarChart3} label="RELAT." />
      </nav>
    </div>
  );
};

export default App;
