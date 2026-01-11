
import React, { useState, useMemo } from 'react';
import { 
  Download, 
  Plus, 
  Search, 
  Filter, 
  Share2, 
  FileSpreadsheet, 
  BookOpen, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  Calendar,
  MoreVertical,
  ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Transaction, TransactionType, PaymentMethod } from '../types';

interface Props {
  store: any;
}

const CashBookView: React.FC<Props> = ({ store }) => {
  const { transactions, addTransaction } = store;
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'dia' | 'semana' | 'mes'>('dia');

  const balances = useMemo(() => {
    let entradas = 0;
    let saidas = 0;
    transactions.forEach((t: Transaction) => {
      if (t.type === 'Entrada') entradas += t.value;
      else saidas += t.value;
    });
    return { entradas, saidas, saldo: entradas - saidas };
  }, [transactions]);

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addTransaction({
      description: formData.get('description') as string,
      type: formData.get('type') as TransactionType,
      value: Number(formData.get('value')),
      paymentMethod: formData.get('paymentMethod') as PaymentMethod,
    });
    setShowAdd(false);
  };

  const shareWhatsApp = () => {
    const text = `*RELATÓRIO DE CAIXA*\nPeríodo: ${filter.toUpperCase()}\n--------------------------\n(+) ENTRADAS: R$ ${balances.entradas.toFixed(2)}\n(-) SAÍDAS: R$ ${balances.saidas.toFixed(2)}\n==========================\n*SALDO TOTAL: R$ ${balances.saldo.toFixed(2)}*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  return (
    <div className="flex flex-col min-h-full animate-in fade-in duration-300">
      {/* Cabeçalho de Resumo Dinâmico (Calculado) */}
      <div className="bg-white border-b px-4 py-6 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-extrabold text-gray-800">Livro Caixa</h2>
          <div className="flex gap-2">
             <button onClick={shareWhatsApp} className="p-2.5 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition active:scale-90">
              <Share2 size={20} />
            </button>
             <button className="p-2.5 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition active:scale-90">
              <FileSpreadsheet size={20} />
            </button>
          </div>
        </div>

        {/* Dashboard de Totais Estilo Profissional */}
        <div className="bg-gray-900 rounded-[2rem] p-6 text-white shadow-2xl shadow-gray-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
          
          <div className="relative z-10">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Saldo Líquido Disponível</p>
            <h3 className="text-3xl font-black mb-6 tracking-tight">R$ {balances.saldo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
            
            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <ArrowUpCircle size={14} className="text-emerald-400" />
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Entradas</p>
                </div>
                <p className="text-lg font-bold text-emerald-400">R$ {balances.entradas.toFixed(2)}</p>
              </div>
              <div className="border-l border-white/10 pl-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <ArrowDownCircle size={14} className="text-rose-400" />
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Saídas</p>
                </div>
                <p className="text-lg font-bold text-rose-400">R$ {balances.saidas.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Filtros de Tempo */}
        <div className="flex bg-white rounded-2xl p-1.5 mb-6 border shadow-inner">
          {['dia', 'semana', 'mes'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`flex-1 py-2.5 text-xs font-black uppercase transition-all rounded-xl ${
                filter === f ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Lista de Transações em Formato de Tabela Automatizada */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-24">
          <div className="bg-gray-50/50 border-b px-4 py-3 grid grid-cols-12 gap-2">
            <div className="col-span-6 text-[10px] font-black text-gray-400 uppercase">Descrição / Data</div>
            <div className="col-span-6 text-right text-[10px] font-black text-gray-400 uppercase">Valor (R$)</div>
          </div>

          <div className="divide-y divide-gray-50">
            {transactions.map((t: Transaction) => (
              <div key={t.id} className="px-4 py-4 grid grid-cols-12 gap-2 items-center hover:bg-gray-50/50 transition cursor-pointer active:bg-gray-100">
                <div className="col-span-7">
                  <p className="font-bold text-gray-800 text-sm truncate">{t.description}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${t.type === 'Entrada' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    <span className="text-[10px] font-medium text-gray-400">
                      {format(new Date(t.date), 'dd MMM, HH:mm', { locale: ptBR })} • {t.paymentMethod}
                    </span>
                  </div>
                </div>
                <div className="col-span-5 text-right">
                  <p className={`font-black text-sm ${t.type === 'Entrada' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {t.type === 'Entrada' ? '+' : '-'} {t.value.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}

            {transactions.length === 0 && (
              <div className="text-center py-20 opacity-20 flex flex-col items-center">
                <BookOpen size={64} strokeWidth={1} className="mb-4 text-gray-400" />
                <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Nenhum lançamento</p>
              </div>
            )}
          </div>

          {/* Rodapé da Tabela com Total Automático do Período */}
          {transactions.length > 0 && (
            <div className="bg-blue-50/30 px-4 py-4 border-t flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-blue-400 uppercase">Total Movimentado</p>
                <p className="text-xs font-bold text-gray-500">{transactions.length} registros</p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-black ${balances.saldo >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  R$ {balances.saldo.toFixed(2)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Botão de Adição Flutuante Dinâmico */}
      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50 ring-4 ring-white"
      >
        <Plus size={32} strokeWidth={3} />
      </button>

      {/* Modal de Novo Lançamento Profissional */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] sm:rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 sm:hidden"></div>
            
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-gray-800">Novo Registro</h3>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 font-bold p-2">Fechar</button>
            </div>

            <form onSubmit={handleAdd} className="space-y-6">
              <div className="space-y-4">
                <div className="relative">
                  <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Descrição do Gasto/Ganho</label>
                  <input 
                    required 
                    name="description" 
                    className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800" 
                    placeholder="Ex: Gasolina, Almoço, Venda..." 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Valor Total</label>
                    <input 
                      required 
                      name="value" 
                      type="number" 
                      step="0.01" 
                      className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-black text-gray-800 text-xl" 
                      placeholder="0,00" 
                    />
                  </div>
                  <div className="relative">
                    <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Tipo</label>
                    <select 
                      name="type" 
                      className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800 appearance-none"
                    >
                      <option value="Saída">(-) SAÍDA</option>
                      <option value="Entrada">(+) ENTRADA</option>
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <label className="text-[10px] font-black text-gray-400 uppercase absolute left-4 top-2">Meio de Pagamento</label>
                  <select 
                    name="paymentMethod" 
                    className="w-full bg-gray-50 border-0 rounded-2xl px-4 pt-7 pb-3 outline-none focus:ring-4 focus:ring-blue-100 font-bold text-gray-800 appearance-none"
                  >
                    <option value="dinheiro">Dinheiro vivo</option>
                    <option value="pix">Transferência PIX</option>
                    <option value="cartão">Cartão Débito/Crédito</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="submit" 
                  className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-lg shadow-2xl shadow-blue-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  SALVAR NO CAIXA <ChevronRight size={24} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashBookView;
