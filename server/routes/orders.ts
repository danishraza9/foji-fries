import { Router, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { requireAuthorizedAdmin } from '../middleware/auth.js';
import { allFeedback, allOrders, createOrder, readOrder, saveFeedback, updateOrderStatus } from '../config/sqlite.js';
import { loadAuthoritativeMenuCatalog } from './menu.js';
import { validatePickupOrderPayload, type IncomingOrderBody } from '../services/orderValidation.js';

const VALID_STATUSES = ['Pending', 'Accepted', 'Preparing', 'Ready for Pickup', 'Completed'] as const;
type OrderStatus = (typeof VALID_STATUSES)[number];

function generateOrderNumber(): string {
  return `FF-${Date.now().toString(36).slice(-4).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

export function createOrdersRouter(): Router {
  const router = Router();
  router.post('/orders', async (req: Request, res: Response) => {
    const { items } = await loadAuthoritativeMenuCatalog();
    const validation = validatePickupOrderPayload((req.body || {}) as IncomingOrderBody, items);
    if (!validation.ok) { res.status(400).json({ error: validation.error }); return; }
    const feedbackToken = crypto.randomBytes(32).toString('hex');
    const orderDocument = { orderNumber: generateOrderNumber(), feedbackToken, hasFeedback: false, ...validation.value, status: 'Pending' as OrderStatus, whatsappInitiated: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    try {
      const { id, order } = createOrder(orderDocument);
      const { feedbackToken: _token, ...safeOrder } = order;
      res.status(201).json({ order: { id, ...safeOrder }, feedbackToken, persisted: true, message: 'Pickup order saved. Please send your WhatsApp message for confirmation.' });
    } catch (err) { res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to save order to SQLite.' }); }
  });

  router.post('/orders/:id/feedback', (req: Request, res: Response) => {
    const orderId = req.params.id?.trim();
    const token = req.body?.feedbackToken;
    const rating = Number(req.body?.rating);
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const customerName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim().slice(0, 80) : '';
    if (!orderId || typeof token !== 'string' || !Number.isInteger(rating) || rating < 1 || rating > 5 || !comment || comment.length > 2000) { res.status(400).json({ error: 'Provide a valid rating and comment.' }); return; }
    const order = readOrder(orderId);
    if (!order) { res.status(404).json({ error: 'Order not found.' }); return; }
    const result = saveFeedback(orderId, token, { orderId, orderNumber: order.orderNumber, rating, comment, customerName, createdAt: new Date().toISOString() });
    if (result !== 'saved') { const status = result === 'missing' ? 404 : result === 'invalid' ? 403 : 409; res.status(status).json({ error: result === 'missing' ? 'Order not found.' : result === 'invalid' ? 'Invalid feedback link.' : 'Feedback has already been submitted.' }); return; }
    res.status(201).json({ message: 'Thank you for your feedback!' });
  });

  router.get('/admin/feedback', requireAuthorizedAdmin, (_req, res) => { res.json({ feedback: allFeedback() }); });
  router.get('/admin/orders', requireAuthorizedAdmin, (_req, res) => { res.json({ orders: allOrders() }); });
  router.patch('/admin/orders/:id/status', requireAuthorizedAdmin, (req, res) => {
    const orderId = req.params.id?.trim();
    const status = (req.body as { status?: unknown })?.status;
    if (!orderId || typeof status !== 'string' || !VALID_STATUSES.includes(status as OrderStatus)) { res.status(400).json({ error: `Invalid order status. Allowed statuses: ${VALID_STATUSES.join(', ')}.` }); return; }
    const order = updateOrderStatus(orderId, status, new Date().toISOString());
    if (!order) { res.status(404).json({ error: 'Order not found.' }); return; }
    res.json({ order });
  });
  return router;
}
