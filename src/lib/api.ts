import type {
  CreateOrderPayload,
  FirebaseStatusResponse,
  MenuItem,
  OrderRecord,
  OrderStatus,
} from '@/types';

const API_BASE = '/api';

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Unexpected server response (${res.status}).`);
    }
  }

  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function fetchPublicMenu(): Promise<{
  items: MenuItem[];
  source: 'sqlite' | 'official_catalog';
}> {
  const res = await fetch(`${API_BASE}/menu`, {
    headers: { Accept: 'application/json' },
  });
  return parseResponse(res);
}

export async function fetchBackendStatus(): Promise<FirebaseStatusResponse> {
  const res = await fetch(`${API_BASE}/health`, {
    headers: { Accept: 'application/json' },
  });
  return parseResponse(res);
}

export async function fetchDetectedGalleryAssets(): Promise<{
  detected: Array<{ id: string; src: string; filename: string }>;
}> {
  const res = await fetch(`${API_BASE}/gallery`, {
    headers: { Accept: 'application/json' },
  });
  return parseResponse(res);
}

export async function submitPickupOrder(payload: CreateOrderPayload): Promise<{
  order: OrderRecord;
  feedbackToken: string;
  persisted: boolean;
  message: string;
}> {
  const res = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

export async function submitOrderFeedback(orderId: string, payload: { feedbackToken: string; rating: number; comment: string; customerName?: string }): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/feedback`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
  return parseResponse(res);
}

export async function fetchAdminFeedback(idToken: string): Promise<{ feedback: Array<{ id: string; orderId: string; orderNumber: string; rating: number; comment: string; customerName?: string; createdAt: string }> }> {
  const res = await fetch(`${API_BASE}/admin/feedback`, { headers: { Authorization: `Bearer ${idToken}`, Accept: 'application/json' } });
  return parseResponse(res);
}

export async function fetchAdminOrders(idToken: string): Promise<{
  orders: OrderRecord[];
}> {
  const res = await fetch(`${API_BASE}/admin/orders`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
  });
  return parseResponse(res);
}

export async function updateAdminOrderStatus(
  idToken: string,
  orderId: string,
  status: OrderStatus
): Promise<{ order: OrderRecord }> {
  const res = await fetch(`${API_BASE}/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({ status }),
  });
  return parseResponse(res);
}

export async function fetchAdminMenu(idToken: string): Promise<{
  items: MenuItem[];
  source: 'sqlite' | 'official_catalog';
}> {
  const res = await fetch(`${API_BASE}/admin/menu`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
  });
  return parseResponse(res);
}

export async function saveAdminMenuItem(
  idToken: string,
  item: Omit<MenuItem, 'id'> & { id?: string }
): Promise<{ item: MenuItem }> {
  const isUpdate = Boolean(item.id);
  const url = isUpdate
    ? `${API_BASE}/admin/menu/${encodeURIComponent(item.id!)}`
    : `${API_BASE}/admin/menu`;

  const res = await fetch(url, {
    method: isUpdate ? 'PUT' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
    body: JSON.stringify(item),
  });
  return parseResponse(res);
}

export async function toggleAdminMenuItemActive(
  idToken: string,
  itemId: string,
  active: boolean
): Promise<{ item: MenuItem }> {
  const res = await fetch(`${API_BASE}/admin/menu/${encodeURIComponent(itemId)}/active`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
    body: JSON.stringify({ active }),
  });
  return parseResponse(res);
}

export async function seedOfficialMenu(
  idToken: string
): Promise<{ count: number; items: MenuItem[] }> {
  const res = await fetch(`${API_BASE}/admin/menu/seed`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      Accept: 'application/json',
    },
  });
  return parseResponse(res);
}
