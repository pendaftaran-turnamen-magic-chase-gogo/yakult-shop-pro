import { Transaction, LossRecord, Product, StoreSettings, StoreContent } from './types';
import { PRODUCTS } from './constants';
const DB_KEY = 'yakult_shop_db';
export interface DatabaseSchema { transactions: Transaction[]; history: Transaction[]; losses: LossRecord[]; products: Product[]; settings: StoreSettings; content: StoreContent; }
const DEFAULT_CONTENT: StoreContent = { testimonials: [], gallery: [], faqs: [], infos: [], shopRating: 5.0 };
const DEFAULT_DB: DatabaseSchema = { transactions: [], history: [], losses: [], products: PRODUCTS, settings: { storeName: 'TOKOTOPARYA', whatsapp: '628123456789', qrisImageUrl: '', qrisTimerMinutes: 10 }, content: DEFAULT_CONTENT };
export const getDB = (): DatabaseSchema => { try { const data = localStorage.getItem(DB_KEY); if (!data) return DEFAULT_DB; const parsed = JSON.parse(data); return { ...DEFAULT_DB, ...parsed }; } catch (e) { return DEFAULT_DB; } };
export const saveDB = (data: DatabaseSchema) => { localStorage.setItem(DB_KEY, JSON.stringify(data)); };
