import type { CartItem } from '@/types';
import { BRAND } from '@/config/brand';
import { formatPKR } from '@/lib/format';

export interface WhatsAppOrderDetails {
  orderNumber?: string;
  customerName: string;
  customerPhone?: string;
  pickupNotes?: string;
  items: CartItem[];
  totalAmount: number;
}

/**
 * Generates a cleanly formatted WhatsApp pickup order message for FOJI FRIES.
 * Note: The customer must manually send the message in WhatsApp; opening the link
 * does NOT confirm the order until FOJI FRIES confirms availability.
 */
export function buildWhatsAppOrderMessage(details: WhatsAppOrderDetails): string {
  const lines: string[] = [
    'Assalam-o-Alaikum FOJI FRIES!',
    'I would like to place a *PICKUP ONLY* order:',
    '',
  ];

  if (details.orderNumber) {
    lines.push(`*Order Ref:* ${details.orderNumber}`);
  }
  lines.push(`*Customer Name:* ${details.customerName.trim()}`);
  if (details.customerPhone && details.customerPhone.trim()) {
    lines.push(`*Phone:* ${details.customerPhone.trim()}`);
  }
  lines.push(`*Order Type:* PICKUP ONLY (No Home Delivery)`);
  lines.push('');
  lines.push('*Order Items:*');

  details.items.forEach((item, index) => {
    const variantParts: string[] = [];
    if (item.flavour) variantParts.push(`Flavour: ${item.flavour}`);
    if (item.drinkType) variantParts.push(`Type: ${item.drinkType}`);
    if (item.size) variantParts.push(`Size: ${item.size}`);

    const variantText = variantParts.length > 0 ? ` (${variantParts.join(', ')})` : '';
    const lineTotal = item.unitPrice * item.quantity;

    lines.push(
      `${index + 1}. ${item.name}${variantText} x ${item.quantity} — ${formatPKR(item.unitPrice)} each = ${formatPKR(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`*Total Amount:* ${formatPKR(details.totalAmount)}`);

  if (details.pickupNotes && details.pickupNotes.trim()) {
    lines.push(`*Pickup Notes:* ${details.pickupNotes.trim()}`);
  }

  lines.push('');
  lines.push('Please confirm my order and pickup availability. Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppCheckoutUrl(details: WhatsAppOrderDetails): string {
  const message = buildWhatsAppOrderMessage(details);
  return `${BRAND.contact.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}
