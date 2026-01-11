
export type PaymentMethod = 'dinheiro' | 'pix' | 'cartão';
export type TransactionType = 'Entrada' | 'Saída';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  type: TransactionType;
  value: number;
  paymentMethod: PaymentMethod;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  sellPrice: number;
  cost: number;
  stock: number;
  minStock: number;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Sale {
  id: string;
  date: string;
  items: SaleItem[];
  total: number;
  paymentMethod: PaymentMethod;
  areaId?: string;
}

export interface Area {
  id: string;
  name: string;
  goal: number;
  lat?: number;
  lng?: number;
  totalFaturado: number;
  vendasCount: number;
}

export interface FixedExpense {
  id: string;
  description: string;
  value: number;
  dueDate: string;
  isPaid: boolean;
}

export interface WorkingSession {
  id: string;
  startTime: string;
  endTime?: string;
  startLat?: number;
  startLng?: number;
  totalFaturado: number;
  vendasCount: number;
}

export type TabType = 'CAIXA' | 'ESTOQUE' | 'PDV' | 'MAPA' | 'RELATORIO' | 'DESPESAS';
