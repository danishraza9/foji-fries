import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { OFFICIAL_MENU_CATALOG, type ServerMenuItem } from '../data/officialMenu.js';

const databaseFile = path.resolve(process.cwd(), process.env.SQLITE_DB_PATH || 'data/foji-fries.sqlite');
fs.mkdirSync(path.dirname(databaseFile), { recursive: true });
export const sqlite = new Database(databaseFile);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS menu (id TEXT PRIMARY KEY, data TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, order_number TEXT NOT NULL, data TEXT NOT NULL, feedback_token TEXT NOT NULL, has_feedback INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS feedback (order_id TEXT PRIMARY KEY REFERENCES orders(id), data TEXT NOT NULL);
`);
if ((sqlite.prepare('SELECT COUNT(*) AS count FROM menu').get() as { count: number }).count === 0) {
  const insert = sqlite.prepare('INSERT INTO menu (id, data) VALUES (?, ?)');
  const seed = sqlite.transaction(() => OFFICIAL_MENU_CATALOG.forEach(({ id, ...data }) => insert.run(id, JSON.stringify(data))));
  seed();
}

const parse = <T>(value: string): T => JSON.parse(value) as T;
export function allMenuItems(): ServerMenuItem[] {
  return (sqlite.prepare('SELECT id, data FROM menu').all() as Array<{ id: string; data: string }>).map((row) => ({ id: row.id, ...parse<Omit<ServerMenuItem, 'id'>>(row.data) }));
}
export function saveMenuItem(id: string, data: Omit<ServerMenuItem, 'id'>): void {
  sqlite.prepare('INSERT INTO menu(id,data) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data').run(id, JSON.stringify(data));
}
export function setMenuActive(id: string, active: boolean): ServerMenuItem | null {
  let item = allMenuItems().find((entry) => entry.id === id);
  if (!item) { const original = OFFICIAL_MENU_CATALOG.find((entry) => entry.id === id); if (!original) return null; item = original; }
  const { id: _id, ...data } = item;
  saveMenuItem(id, { ...data, active });
  return { id, ...data, active };
}
export function createOrder(data: Record<string, unknown>): { id: string; order: Record<string, unknown> } {
  const id = crypto.randomUUID();
  const order = { ...data };
  sqlite.prepare('INSERT INTO orders(id,order_number,data,feedback_token) VALUES(?,?,?,?)').run(id, String(data.orderNumber), JSON.stringify(order), String(data.feedbackToken));
  return { id, order };
}
export function readOrder(id: string): (Record<string, unknown> & { id: string; feedbackToken: string; hasFeedback: boolean }) | null {
  const row = sqlite.prepare('SELECT data, feedback_token, has_feedback FROM orders WHERE id=?').get(id) as { data: string; feedback_token: string; has_feedback: number } | undefined;
  return row ? { ...parse<Record<string, unknown>>(row.data), id, feedbackToken: row.feedback_token, hasFeedback: Boolean(row.has_feedback) } : null;
}
export function allOrders(): Array<Record<string, unknown> & { id: string }> {
  return (sqlite.prepare('SELECT id,data FROM orders ORDER BY json_extract(data,\'$.createdAt\') DESC LIMIT 200').all() as Array<{ id: string; data: string }>).map(({ id, data }) => { const { feedbackToken: _token, ...order } = parse<Record<string, unknown>>(data); return { ...order, id }; });
}
export function saveFeedback(orderId: string, token: string, data: Record<string, unknown>): 'saved' | 'missing' | 'invalid' | 'duplicate' {
  const submit = sqlite.transaction(() => {
    const row = sqlite.prepare('SELECT feedback_token,has_feedback FROM orders WHERE id=?').get(orderId) as { feedback_token: string; has_feedback: number } | undefined;
    if (!row) return 'missing' as const;
    if (row.feedback_token !== token) return 'invalid' as const;
    if (row.has_feedback) return 'duplicate' as const;
    sqlite.prepare('INSERT INTO feedback(order_id,data) VALUES(?,?)').run(orderId, JSON.stringify(data));
    sqlite.prepare('UPDATE orders SET has_feedback=1 WHERE id=?').run(orderId);
    const orderData = parse<Record<string, unknown>>((sqlite.prepare('SELECT data FROM orders WHERE id=?').get(orderId) as { data: string }).data);
    sqlite.prepare('UPDATE orders SET data=? WHERE id=?').run(JSON.stringify({ ...orderData, hasFeedback: true }), orderId);
    return 'saved' as const;
  });
  return submit();
}
export function allFeedback(): Array<Record<string, unknown> & { id: string }> {
  return (sqlite.prepare('SELECT order_id,data FROM feedback ORDER BY json_extract(data,\'$.createdAt\') DESC LIMIT 500').all() as Array<{ order_id: string; data: string }>).map(({ order_id, data }) => ({ ...parse<Record<string, unknown>>(data), id: order_id }));
}
export function updateOrderStatus(id: string, status: string, updatedAt: string): Record<string, unknown> | null {
  const current = readOrder(id); if (!current) return null;
  const { feedbackToken: _token, hasFeedback: _hasFeedback, ...safe } = current;
  const updated = { ...safe, status, updatedAt };
  sqlite.prepare('UPDATE orders SET data=? WHERE id=?').run(JSON.stringify(updated), id);
  return { ...updated, id };
}
