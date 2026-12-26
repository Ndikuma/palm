import Dexie, { type Table } from 'dexie';
import type {
  Plantation,
  Party,
  Harvest,
  Reception,
  Purchase,
  Payment,
  Production,
  InventoryItem,
  StockMovement,
  DocumentTemplate,
  CompanySettings,
} from '@/types';

export class PalmAgriDB extends Dexie {
  plantations!: Table<Plantation, string>;
  parties!: Table<Party, string>;
  harvests!: Table<Harvest, string>;
  receptions!: Table<Reception, string>;
  purchases!: Table<Purchase, string>;
  payments!: Table<Payment, string>;
  productions!: Table<Production, string>;
  inventoryItems!: Table<InventoryItem, string>;
  stockMovements!: Table<StockMovement, string>;
  templates!: Table<DocumentTemplate, string>;
  settings!: Table<CompanySettings, string>;

  constructor() {
    super('palm_agri_db');
    this.version(1).stores({
      plantations: 'id, name, location, createdAt',
      parties: 'id, type, fullName, active, createdAt',
      harvests: 'id, plantationId, workerId, date, createdAt',
      receptions: 'id, date, partyId, plantationId, harvestId, createdAt',
      purchases: 'id, date, partyId, createdAt',
      payments: 'id, date, partyId, direction, reason, reference, createdAt',
      productions: 'id, date, createdAt',
      inventoryItems: 'id, name, category, createdAt',
      stockMovements: 'id, date, itemId, type, createdAt',
      templates: 'id, name, module, source, createdAt',
      settings: 'id',
    });
  }
}

export const db = new PalmAgriDB();
