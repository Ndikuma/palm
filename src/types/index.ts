export type UUID = string;

export type PartyType = 'worker' | 'supplier' | 'both';
export type PaymentDirection = 'out' | 'in'; // out = money paid to worker/supplier
export type PaymentReason = 'advance' | 'partial' | 'full' | 'purchase' | 'other';
export type StockMoveType = 'in' | 'out' | 'adjustment';

export interface Plantation {
  id: UUID;
  name: string;
  location: string;
  areaHa?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Party {
  id: UUID;
  type: PartyType;
  fullName: string;
  phone?: string;
  role?: string; // harvester, transporter, etc.
  address?: string;
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Harvest {
  id: UUID;
  plantationId: UUID;
  date: string; // ISO date
  workerId?: UUID;
  bunchCount?: number;
  weightKg: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Reception {
  id: UUID;
  date: string;
  partyId: UUID; // supplier/worker who brought fruits
  plantationId?: UUID;
  harvestId?: UUID;
  weightKg: number;
  unitPrice: number; // per kg
  totalAmount: number;
  advanceDeducted: number;
  netAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Purchase {
  id: UUID;
  date: string;
  partyId: UUID;
  weightKg: number;
  unitPrice: number;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: UUID;
  date: string;
  partyId: UUID;
  direction: PaymentDirection;
  reason: PaymentReason;
  amount: number;
  reference?: string; // reception/purchase id
  method?: string; // cash, mobile money
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Production {
  id: UUID;
  date: string;
  fruitProcessedKg: number;
  oilProducedKg: number;
  oilProducedLiters?: number;
  lossesKg: number;
  yieldRate: number; // %
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: UUID;
  name: string;
  unit: string; // kg, L, pcs
  category: 'raw' | 'finished' | 'consumable';
  currentQty: number;
  minQty?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: UUID;
  date: string;
  itemId: UUID;
  type: StockMoveType;
  quantity: number;
  reference?: string;
  reason?: string;
  notes?: string;
  createdAt: string;
}

export interface CompanySettings {
  id: string; // singleton 'settings'
  companyName: string;
  address?: string;
  phone?: string;
  logoDataUrl?: string;
  currency: string;
  unitWeight: string;
  managerName?: string;
  nif?: string;
  rc?: string;
  footerNote?: string;
  receiptCounters?: Record<string, number>; // next free number per document kind
}

export type ColumnType = 'text' | 'number' | 'date' | 'currency' | 'computed';

export interface TemplateColumn {
  id: string;
  label: string;
  key: string; // field key or computed name
  type: ColumnType;
  width?: number; // relative
  required?: boolean;
  compute?: 'sum' | 'multiply' | 'subtract' | 'balance';
  computeFields?: string[]; // keys used for compute
  showTotal?: boolean;
}

export interface DocumentTemplate {
  id: UUID;
  name: string;
  description?: string;
  source: 'system' | 'custom';
  module: 'reception' | 'purchase' | 'payment' | 'harvest' | 'production' | 'inventory' | 'custom';
  orientation: 'portrait' | 'landscape';
  pageSize: 'a4';
  columns: TemplateColumn[];
  headerTitle: string;
  subtitle?: string;
  showLogo: boolean;
  showTotals: boolean;
  showSignatures: boolean;
  signatures: string[]; // labels
  createdAt: string;
  updatedAt: string;
}
