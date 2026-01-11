
import { useState, useEffect, useCallback } from 'react';
import { Transaction, Product, Area, WorkingSession, Sale, PaymentMethod, FixedExpense } from './types';

export interface UserProfile {
  name: string;
  employeeId: string;
  dailyGoal: number;
}

export const useAppState = () => {
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('pap_user');
    return saved ? JSON.parse(saved) : { name: 'Vendedor Autônomo', employeeId: 'PAP-001', dailyGoal: 1000 };
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('pap_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('pap_products');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Exemplo Produto A', code: '101', sellPrice: 50.0, cost: 25.0, stock: 10, minStock: 3 },
      { id: '2', name: 'Exemplo Produto B', code: '102', sellPrice: 30.0, cost: 15.0, stock: 5, minStock: 2 }
    ];
  });

  const [areas, setAreas] = useState<Area[]>(() => {
    const saved = localStorage.getItem('pap_areas');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Centro', goal: 500, totalFaturado: 0, vendasCount: 0 },
      { id: '2', name: 'Vila Norte', goal: 300, totalFaturado: 0, vendasCount: 0 }
    ];
  });

  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(() => {
    const saved = localStorage.getItem('pap_fixed_expenses');
    return saved ? JSON.parse(saved) : [
      { id: '1', description: 'Combustível Mensal', value: 400.0, dueDate: '20', isPaid: false },
      { id: '2', description: 'Internet/Celular', value: 100.0, dueDate: '10', isPaid: false }
    ];
  });

  const [activeSession, setActiveSession] = useState<WorkingSession | null>(() => {
    const saved = localStorage.getItem('pap_active_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('pap_sales');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistência automática
  useEffect(() => localStorage.setItem('pap_user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('pap_transactions', JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem('pap_products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('pap_areas', JSON.stringify(areas)), [areas]);
  useEffect(() => localStorage.setItem('pap_fixed_expenses', JSON.stringify(fixedExpenses)), [fixedExpenses]);
  useEffect(() => localStorage.setItem('pap_active_session', JSON.stringify(activeSession)), [activeSession]);
  useEffect(() => localStorage.setItem('pap_sales', JSON.stringify(sales)), [sales]);

  const updateUser = (userData: Partial<UserProfile>) => setUser(prev => ({ ...prev, ...userData }));

  const addArea = (name: string, goal: number, lat: number, lng: number) => {
    const newArea: Area = { id: crypto.randomUUID(), name, goal, lat, lng, totalFaturado: 0, vendasCount: 0 };
    setAreas(prev => [...prev, newArea]);
  };

  const addTransaction = (t: Omit<Transaction, 'id' | 'date'>) => {
    const newT: Transaction = { ...t, id: crypto.randomUUID(), date: new Date().toISOString() };
    setTransactions(prev => [newT, ...prev]);
  };

  const addFixedExpense = (expense: Omit<FixedExpense, 'id'>) => {
    setFixedExpenses(prev => [...prev, { ...expense, id: crypto.randomUUID() }]);
  };

  const removeFixedExpense = (id: string) => setFixedExpenses(prev => prev.filter(e => e.id !== id));
  const toggleFixedExpensePaid = (id: string) => setFixedExpenses(prev => prev.map(e => e.id === id ? { ...e, isPaid: !e.isPaid } : e));

  const addProduct = (p: Omit<Product, 'id'>) => setProducts(prev => [...prev, { ...p, id: crypto.randomUUID() }]);
  const updateProduct = (p: Product) => setProducts(prev => prev.map(item => item.id === p.id ? p : item));

  const startSession = (lat?: number, lng?: number) => {
    setActiveSession({ id: crypto.randomUUID(), startTime: new Date().toISOString(), startLat: lat, startLng: lng, totalFaturado: 0, vendasCount: 0 });
  };
  const endSession = () => setActiveSession(null);

  const processSale = (saleItems: { product: Product, quantity: number }[], paymentMethod: PaymentMethod, areaId?: string) => {
    const total = saleItems.reduce((acc, item) => acc + (item.product.sellPrice * item.quantity), 0);
    const saleId = crypto.randomUUID();
    const date = new Date().toISOString();

    setProducts(prev => prev.map(p => {
      const soldItem = saleItems.find(si => si.product.id === p.id);
      return soldItem ? { ...p, stock: p.stock - soldItem.quantity } : p;
    }));

    addTransaction({ description: `Venda #${saleId.slice(0, 6)}`, type: 'Entrada', value: total, paymentMethod });

    if (areaId) {
      setAreas(prev => prev.map(a => a.id === areaId ? { ...a, totalFaturado: a.totalFaturado + total, vendasCount: a.vendasCount + 1 } : a));
    }

    if (activeSession) {
      setActiveSession(prev => prev ? { ...prev, totalFaturado: prev.totalFaturado + total, vendasCount: prev.vendasCount + 1 } : null);
    }

    setSales(prev => [{
      id: saleId, date, total, paymentMethod, areaId,
      items: saleItems.map(si => ({ productId: si.product.id, productName: si.product.name, quantity: si.quantity, unitPrice: si.product.sellPrice, total: si.product.sellPrice * si.quantity }))
    }, ...prev]);
  };

  return {
    user, updateUser, transactions, products, areas, addArea, fixedExpenses, addFixedExpense, removeFixedExpense, 
    toggleFixedExpensePaid, activeSession, sales, addTransaction, updateProduct, addProduct, startSession, endSession, processSale, setAreas
  };
};
