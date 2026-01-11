
import React, { useState } from 'react';
import { Package, Search, Plus, AlertTriangle, Edit3, Trash2 } from 'lucide-react';
import { Product } from '../types';

interface Props {
  store: any;
}

const InventoryView: React.FC<Props> = ({ store }) => {
  const { products, updateProduct, addProduct } = store;
  const [showAdd, setShowAdd] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter((p: Product) => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.includes(searchTerm)
  );

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addProduct({
      name: formData.get('name') as string,
      code: formData.get('code') as string,
      sellPrice: Number(formData.get('sellPrice')),
      cost: Number(formData.get('cost')),
      stock: Number(formData.get('stock')),
      minStock: Number(formData.get('minStock')),
    });
    setShowAdd(false);
  };

  return (
    <div className="p-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Estoque</h2>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
          {products.length} Itens
        </span>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Buscar produto ou código..."
          className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-4 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Stock Alerts */}
      {products.some((p: Product) => p.stock <= p.minStock) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="text-amber-600 shrink-0" size={20} />
          <div>
            <p className="text-sm font-bold text-amber-800">Estoque Baixo!</p>
            <p className="text-[11px] text-amber-700 font-medium">Alguns produtos atingiram o nível mínimo.</p>
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="space-y-4 mb-24">
        {filteredProducts.map((p: Product) => (
          <div key={p.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
            {p.stock <= p.minStock && (
              <div className="absolute top-0 right-0 w-2 h-full bg-amber-400" />
            )}
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-0.5">#{p.code}</p>
                <h3 className="font-bold text-gray-800">{p.name}</h3>
              </div>
              <button className="text-gray-300 hover:text-blue-600 transition p-1">
                <Edit3 size={18} />
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="bg-gray-50 rounded-xl p-2 text-center">
                <p className="text-[9px] font-bold text-gray-400 uppercase">Estoque</p>
                <p className={`text-sm font-black ${p.stock <= p.minStock ? 'text-amber-600' : 'text-gray-800'}`}>
                  {p.stock} un
                </p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2 text-center">
                <p className="text-[9px] font-bold text-gray-400 uppercase">Venda</p>
                <p className="text-sm font-black text-emerald-600">R$ {p.sellPrice.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-2 text-center">
                <p className="text-[9px] font-bold text-gray-400 uppercase">Custo</p>
                <p className="text-sm font-black text-gray-500">R$ {p.cost.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-20 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition z-40"
      >
        <Plus size={32} />
      </button>

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Novo Produto</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Nome do Produto</label>
                <input required name="name" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: Natura Kaiak 100ml" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Código / SKU</label>
                <input required name="code" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 001" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Preço Venda</label>
                  <input required name="sellPrice" type="number" step="0.01" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="0,00" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Custo</label>
                  <input required name="cost" type="number" step="0.01" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="0,00" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Qtd Atual</label>
                  <input required name="stock" type="number" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase block mb-1">Qtd Mínima</label>
                  <input required name="minStock" type="number" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" placeholder="0" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-3 font-bold text-gray-500">Cancelar</button>
                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
