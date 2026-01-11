
import React, { useState, useMemo } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, CheckCircle2, ChevronRight, MapPin } from 'lucide-react';
import { Product, PaymentMethod } from '../types';

interface Props {
  store: any;
}

const POSView: React.FC<Props> = ({ store }) => {
  const { products, processSale, areas, activeSession } = store;
  const [cart, setCart] = useState<{ productId: string, quantity: number }[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('dinheiro');
  const [selectedAreaId, setSelectedAreaId] = useState<string>(areas[0]?.id || '');
  const [success, setSuccess] = useState(false);

  const cartItems = useMemo(() => {
    return cart.map(item => {
      const product = products.find((p: Product) => p.id === item.productId);
      return { product, quantity: item.quantity };
    }).filter(item => item.product);
  }, [cart, products]);

  const total = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.product.sellPrice * item.quantity), 0);
  }, [cartItems]);

  const addToCart = (productId: string) => {
    const product = products.find((p: Product) => p.id === productId);
    if (!product || product.stock <= 0) {
      alert('Produto sem estoque!');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert('Quantidade máxima atingida!');
          return prev;
        }
        return prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === productId);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.productId !== productId);
    });
  };

  const handleFinish = () => {
    if (cart.length === 0) return;
    
    processSale(cartItems, paymentMethod, selectedAreaId);
    setCart([]);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] p-8 text-center animate-in zoom-in-90 duration-300">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 size={64} className="text-emerald-600" />
        </div>
        <h2 className="text-2xl font-black text-gray-800 mb-2">Venda Finalizada!</h2>
        <p className="text-gray-500 font-medium">Estoque atualizado e saldo registrado no caixa.</p>
      </div>
    );
  }

  return (
    <div className="p-4 flex flex-col min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800">Ponto de Venda</h2>
        <div className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded-md font-bold uppercase">
          <MapPin size={12} />
          <span>{areas.find((a: any) => a.id === selectedAreaId)?.name || 'Sem Área'}</span>
        </div>
      </div>

      {/* Product Selection */}
      <div className="mb-6">
        <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Selecionar Produtos</label>
        <div className="grid grid-cols-2 gap-3">
          {products.map((p: Product) => (
            <button
              key={p.id}
              onClick={() => addToCart(p.id)}
              disabled={p.stock <= 0}
              className={`p-3 rounded-2xl border text-left transition-all relative ${
                p.stock <= 0 
                  ? 'bg-gray-100 border-gray-200 opacity-60 grayscale cursor-not-allowed' 
                  : 'bg-white border-gray-100 active:scale-95 active:bg-blue-50'
              }`}
            >
              <p className="text-[10px] font-bold text-gray-400 mb-0.5">{p.code}</p>
              <h4 className="text-xs font-bold text-gray-800 leading-tight mb-2 h-8 line-clamp-2">{p.name}</h4>
              <p className="text-sm font-black text-blue-600">R$ {p.sellPrice.toFixed(2)}</p>
              <div className="absolute top-2 right-2 text-[8px] font-black bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">
                {p.stock} UN
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Cart Summary */}
      {cart.length > 0 ? (
        <div className="flex-1 space-y-3 mb-6 bg-white rounded-3xl p-5 border shadow-sm">
          <div className="flex items-center justify-between border-b pb-3 mb-2">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <ShoppingCart size={18} /> Carrinho
            </h3>
            <button onClick={() => setCart([])} className="text-gray-400 hover:text-rose-500">
              <Trash2 size={16} />
            </button>
          </div>
          <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
            {cartItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex-1 pr-4">
                  <p className="text-sm font-bold text-gray-800 leading-tight">{item.product.name}</p>
                  <p className="text-[11px] text-gray-500">R$ {item.product.sellPrice.toFixed(2)} x {item.quantity}</p>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1 border">
                  <button onClick={() => removeFromCart(item.product.id)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-rose-500 transition">
                    <Minus size={14} />
                  </button>
                  <span className="text-sm font-black w-4 text-center">{item.quantity}</span>
                  <button onClick={() => addToCart(item.product.id)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:text-blue-500 transition">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="border-t pt-4 mt-2 space-y-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Forma de Pagamento</label>
              <div className="grid grid-cols-3 gap-2">
                {['dinheiro', 'pix', 'cartão'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setPaymentMethod(m as any)}
                    className={`py-2 text-[10px] font-bold uppercase rounded-xl border transition-all ${
                      paymentMethod === m ? 'bg-blue-600 border-blue-600 text-white' : 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Área do Trabalho</label>
              <select 
                value={selectedAreaId}
                onChange={(e) => setSelectedAreaId(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-bold outline-none"
              >
                {areas.map((a: any) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between py-2">
              <p className="text-sm font-bold text-gray-500 uppercase">Total</p>
              <p className="text-2xl font-black text-gray-800 tracking-tight">R$ {total.toFixed(2)}</p>
            </div>

            <button
              onClick={handleFinish}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition-all text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-200 flex items-center justify-center gap-2"
            >
              FINALIZAR VENDA <ChevronRight size={24} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-30">
          <ShoppingCart size={80} className="mb-4" />
          <p className="text-lg font-bold">Carrinho Vazio</p>
          <p className="text-sm">Selecione produtos acima para começar</p>
        </div>
      )}
    </div>
  );
};

export default POSView;
