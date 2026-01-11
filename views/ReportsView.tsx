
import React, { useMemo, useState } from 'react';
import { TrendingUp, Users, Target, Award, ArrowUpRight, ArrowDownRight, Briefcase } from 'lucide-react';
import { Area, Sale } from '../types';

interface Props {
  store: any;
}

const ReportsView: React.FC<Props> = ({ store }) => {
  const { sales, areas, setAreas } = store;
  const [editingMetaAreaId, setEditingMetaAreaId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalVendido = sales.reduce((acc: number, s: Sale) => acc + s.total, 0);
    const uniqueClients = sales.length; // Assuming each sale is a client for this simple PAP logic
    const ticketMedio = uniqueClients > 0 ? totalVendido / uniqueClients : 0;
    
    // Find most profitable area
    let bestArea: Area | null = null;
    let max = -1;
    areas.forEach((a: Area) => {
      if (a.totalFaturado > max) {
        max = a.totalFaturado;
        bestArea = a;
      }
    });

    return { totalVendido, uniqueClients, ticketMedio, bestArea };
  }, [sales, areas]);

  const updateAreaGoal = (id: string, newGoal: number) => {
    setAreas((prev: Area[]) => prev.map(a => a.id === id ? { ...a, goal: newGoal } : a));
    setEditingMetaAreaId(null);
  };

  const getStatusMessage = (area: Area) => {
    const percent = (area.totalFaturado / area.goal) * 100;
    if (percent >= 100) return { text: 'Meta Batida!', color: 'text-emerald-600 bg-emerald-50' };
    if (percent >= 80) return { text: 'Meta Próxima', color: 'text-amber-600 bg-amber-50' };
    return { text: 'Meta em Risco', color: 'text-rose-600 bg-rose-50' };
  };

  return (
    <div className="p-4 animate-in fade-in duration-300">
      <h2 className="text-xl font-bold text-gray-800 mb-6">Relatório do Dia</h2>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3">
             <TrendingUp size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Vendido</p>
          <p className="text-xl font-black text-gray-800">R$ {stats.totalVendido.toFixed(2)}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-3">
             <Users size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Clientes</p>
          <p className="text-xl font-black text-gray-800">{stats.uniqueClients}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-3">
             <Target size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Tkt Médio</p>
          <p className="text-xl font-black text-gray-800">R$ {stats.ticketMedio.toFixed(2)}</p>
        </div>
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-3">
             <Award size={20} />
          </div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Melhor Área</p>
          <p className="text-sm font-black text-gray-800 truncate">{stats.bestArea?.name || '---'}</p>
        </div>
      </div>

      {/* Goals Control */}
      <div className="space-y-4 mb-24">
        <h3 className="text-sm font-black text-gray-400 uppercase">Gestão de Metas</h3>
        {areas.map((a: Area) => {
          const status = getStatusMessage(a);
          const percent = (a.totalFaturado / a.goal) * 100;

          return (
            <div key={a.id} className="bg-white rounded-3xl p-6 border shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <Briefcase size={18} className="text-blue-600" />
                    <h4 className="font-black text-gray-800 text-lg">{a.name}</h4>
                 </div>
                 <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${status.color}`}>
                   {status.text}
                 </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                 <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Progresso da Meta</p>
                    <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden border">
                       <div 
                         className={`h-full rounded-full transition-all duration-1000 flex items-center justify-center ${
                           percent >= 100 ? 'bg-emerald-500' : percent >= 80 ? 'bg-amber-400' : 'bg-rose-500'
                         }`}
                         style={{ width: `${Math.min(percent, 100)}%` }}
                       >
                         {percent > 20 && <span className="text-[8px] font-black text-white">{percent.toFixed(0)}%</span>}
                       </div>
                    </div>
                 </div>
                 <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Meta</p>
                    {editingMetaAreaId === a.id ? (
                      <input 
                        autoFocus
                        type="number"
                        className="w-20 bg-gray-50 border rounded-lg px-2 py-1 text-sm font-black"
                        onBlur={(e) => updateAreaGoal(a.id, Number(e.target.value))}
                        onKeyDown={(e) => e.key === 'Enter' && updateAreaGoal(a.id, Number((e.target as any).value))}
                        defaultValue={a.goal}
                      />
                    ) : (
                      <button 
                        onClick={() => setEditingMetaAreaId(a.id)}
                        className="text-lg font-black text-gray-800 hover:text-blue-600 transition"
                      >
                        R$ {a.goal}
                      </button>
                    )}
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                 <div className="bg-gray-50 p-3 rounded-2xl flex items-center gap-3">
                    <ArrowUpRight size={18} className="text-emerald-500" />
                    <div>
                       <p className="text-[9px] font-bold text-gray-400 uppercase">Faturado</p>
                       <p className="text-sm font-black text-emerald-600">R$ {a.totalFaturado.toFixed(2)}</p>
                    </div>
                 </div>
                 <div className="bg-gray-50 p-3 rounded-2xl flex items-center gap-3">
                    <ArrowDownRight size={18} className="text-rose-400" />
                    <div>
                       <p className="text-[9px] font-bold text-gray-400 uppercase">Restante</p>
                       <p className="text-sm font-black text-gray-800">R$ {Math.max(0, a.goal - a.totalFaturado).toFixed(2)}</p>
                    </div>
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReportsView;
