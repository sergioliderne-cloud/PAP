
import React, { useState, useMemo } from 'react';
import { 
  CreditCard, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  TrendingUp, 
  Zap,
  ArrowUpCircle,
  PiggyBank
} from 'lucide-react';
import { FixedExpense, Transaction } from '../types';

interface Props {
  store: any;
}

const ExpensesView: React.FC<Props> = ({ store }) => {
  const { fixedExpenses, addFixedExpense, removeFixedExpense, toggleFixedExpensePaid, transactions } = store;
  const [showAdd, setShowAdd] = useState(false);

  // Cálculos do Mês
  const monthStats = useMemo(() => {
    // Total de entradas no mês atual
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const revenueThisMonth = transactions.reduce((acc: number, t: Transaction) => {
      const tDate = new Date(t.date);
      if (t.type === 'Entrada' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
        return acc + t.value;
      }
      return acc;
    }, 0);

    const totalFixedCosts = fixedExpenses.reduce((acc: number, e: FixedExpense) => acc + e.value, 0);
    const totalPaid = fixedExpenses.filter((e: FixedExpense) => e.isPaid).reduce((acc: number, e: FixedExpense) => acc + e.value, 0);
    
    const progress = totalFixedCosts > 0 ? (revenueThisMonth / totalFixedCosts) * 100 : 100;
    const remainingToBreakeven = Math.max(0, totalFixedCosts - revenueThisMonth);
    const realProfit = Math.max(0, revenueThisMonth - totalFixedCosts);

    return { 
      revenueThisMonth, 
      totalFixedCosts, 
      totalPaid, 
      progress, 
      remainingToBreakeven, 
      realProfit,
      isInTheBlack: revenueThisMonth >= totalFixedCosts
    };
  }, [transactions, fixedExpenses]);

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addFixedExpense({
      description: formData.get('description') as string,
      value: Number(formData.get('value')),
      dueDate: formData.get('dueDate') as string,
      isPaid: false
    });
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col min-h-full animate-in fade-in duration-300 bg-gray-50 pb-24">
      {/* Header & Dashboard */}
      <div className="bg-white border-b px-4 py-6 sticky top-0 z-40">
        <h2 className="text-xl font-extrabold text-gray-800 mb-6">Custos Fixos</h2>
        
        {/* Card de Lucro Real / Ponto de Equilíbrio */}
        <div className={`rounded-[2.5rem] p-6 text-white shadow-2xl relative overflow-hidden transition-all duration-500 ${
          monthStats.isInTheBlack ? 'bg-gradient-to-br from-emerald-500 to-teal-700 shadow-emerald-200' : 'bg-gradient-to-br from-blue-600 to-indigo-800 shadow-blue-200'
        }`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              {monthStats.isInTheBlack ? <Zap size={16} className="text-yellow-300 fill-yellow-300" /> : <PiggyBank size={16} />}
              <p className="text-[10px] font-black uppercase tracking-widest text-white/80">
                {monthStats.isInTheBlack ? 'Operando no Azul (Lucro Real)' : 'Meta de Sobrevivência'}
              </p>
            </div>
            
            <h3 className="text-3xl font-black mb-6">
              R$ {monthStats.isInTheBlack ? monthStats.realProfit.toFixed(2) : monthStats.revenueThisMonth.toFixed(2)}
            </h3>

            {/* Barra de Progresso */}
            <div className="space-y-2">
              <div className="flex justify-between text-[9px] font-black uppercase">
                <span>Progresso das Contas</span>
                <span>{Math.min(100, monthStats.progress).toFixed(0)}%</span>
              </div>
              <div className="h-3 bg-black/20 rounded-full overflow-hidden p-0.5">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${monthStats.isInTheBlack ? 'bg-yellow-300' : 'bg-white'}`}
                  style={{ width: `${Math.min(100, monthStats.progress)}%` }}
                />
              </div>
              <p className="text-[10px] font-medium text-white/70">
                {monthStats.isInTheBlack 
                  ? 'Todas as contas fixas do mês já foram pagas pelas vendas!' 
                  : `Faltam R$ ${monthStats.remainingToBreakeven.toFixed(2)} em vendas para cobrir as despesas.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Resumo Numérico */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-2xl border flex flex-col items-center">
            <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Total Despesas</p>
            <p className="text-lg font-black text-gray-800">R$ {monthStats.totalFixedCosts.toFixed(2)}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border flex flex-col items-center">
            <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Total Pago</p>
            <p className="text-lg font-black text-emerald-600">R$ {monthStats.totalPaid.toFixed(2)}</p>
          </div>
        </div>

        {/* Lista de Despesas */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Minhas Contas Fixas</h3>
            <button 
              onClick={() => setShowAdd(true)}
              className="text-blue-600 flex items-center gap-1 text-[10px] font-black uppercase"
            >
              <Plus size={14} /> Adicionar
            </button>
          </div>

          <div className="space-y-3">
            {fixedExpenses.map((expense: FixedExpense) => (
              <div 
                key={expense.id} 
                className={`bg-white rounded-2xl p-4 border flex items-center justify-between transition-all ${
                  expense.isPaid ? 'opacity-60 bg-gray-50/50' : 'shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => toggleFixedExpensePaid(expense.id)}
                    className={`transition-colors ${expense.isPaid ? 'text-emerald-500' : 'text-gray-300'}`}
                  >
                    {expense.isPaid ? <CheckCircle2 size={24} fill="currentColor" className="text-white" /> : <Circle size={24} />}
                  </button>
                  <div>
                    <h4 className={`font-bold text-sm ${expense.isPaid ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {expense.description}
                    </h4>
                    <p className="text-[10px] font-medium text-gray-400">Vence dia {expense.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-black text-sm ${expense.isPaid ? 'text-gray-400' : 'text-rose-600'}`}>
                    R$ {expense.value.toFixed(2)}
                  </span>
                  <button 
                    onClick={() => removeFixedExpense(expense.id)}
                    className="p-2 text-gray-300 hover:text-rose-500 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

            {fixedExpenses.length === 0 && (
              <div className="text-center py-12 bg-white rounded-3xl border border-dashed flex flex-col items-center opacity-30">
                <CreditCard size={48} strokeWidth={1} className="mb-3 text-gray-400" />
                <p className="text-xs font-black uppercase">Nenhuma despesa fixa</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Adicionar Despesa */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] sm:rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-gray-800">Nova Despesa</h3>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 font-bold p-2">Fechar</button>
            </div>

            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Descrição da Conta</label>
                  <input required name="description" className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 font-bold text-gray-800" placeholder="Ex: Aluguel, MEI, Luz..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Valor Mensal</label>
                    <input required name="value" type="number" step="0.01" className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 font-black text-gray-800" placeholder="0.00" />
                  </div>
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Dia Vencimento</label>
                    <input required name="dueDate" type="number" max="31" min="1" className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 font-black text-gray-800" placeholder="01" />
                  </div>
                </div>
              </div>
              <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-lg shadow-xl flex items-center justify-center gap-2">
                SALVAR DESPESA
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesView;
