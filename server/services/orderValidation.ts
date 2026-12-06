import type { ServerMenuItem } from '../data/officialMenu.js';

export interface IncomingOrderItem {
  productId?: unknown;
  size?: unknown;
  flavour?: unknown;
  drinkType?: unknown;
  quantity?: unknown;
}

export interface IncomingOrderBody {
  customerName?: unknown;
  customerPhone?: unknown;
  pickupNotes?: unknown;
  items?: unknown;
}

export interface ValidatedOrderItem {
  productId: string;
  name: string;
  size?: string;
  flavour?: string;
  drinkType?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ValidatedOrder {
  customerName: string;
  customerPhone?: string;
  pickupNotes?: string;
  items: ValidatedOrderItem[];
  subtotal: number;
  totalAmount: number;
  currency: 'PKR';
  fulfillmentType: 'PICKUP_ONLY';
}

export type ValidationResult =
  | { ok: true; value: ValidatedOrder }
  | { ok: false; error: string };

/**
 * Validates customer pickup order payload on the server and recalculates every PKR price
 * strictly from the authoritative menu catalog so prices cannot be tampered with client-side.
 */
export function validatePickupOrderPayload(
  body: IncomingOrderBody,
  catalog: ServerMenuItem[]
): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Invalid request body.' };
  }

  const customerName =
    typeof body.customerName === 'string' ? body.customerName.trim() : '';
  if (customerName.length < 2 || customerName.length > 80) {
    return {
      ok: false,
      error: 'Customer name is required and must be between 2 and 80 characters.',
    };
  }

  let customerPhone: string | undefined;
  if (typeof body.customerPhone === 'string' && body.customerPhone.trim()) {
    const cleanedPhone = body.customerPhone.trim();
    if (!/^[+\d\s()-]{7,20}$/.test(cleanedPhone)) {
      return { ok: false, error: 'Invalid optional phone number format.' };
    }
    customerPhone = cleanedPhone;
  }

  let pickupNotes: string | undefined;
  if (typeof body.pickupNotes === 'string' && body.pickupNotes.trim()) {
    const cleanedNotes = body.pickupNotes.trim();
    if (cleanedNotes.length > 300) {
      return { ok: false, error: 'Pickup notes cannot exceed 300 characters.' };
    }
    pickupNotes = cleanedNotes;
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return { ok: false, error: 'At least one menu item is required.' };
  }

  if (body.items.length > 30) {
    return { ok: false, error: 'Order contains too many line items (max 30).' };
  }

  const catalogById = new Map<string, ServerMenuItem>();
  catalog.forEach((item) => {
    if (item.active) {
      catalogById.set(item.id, item);
    }
  });

  const validatedItems: ValidatedOrderItem[] = [];
  let subtotal = 0;

  for (const rawItem of body.items as IncomingOrderItem[]) {
    if (!rawItem || typeof rawItem !== 'object') {
      return { ok: false, error: 'Invalid item entry in order.' };
    }

    const productId = typeof rawItem.productId === 'string' ? rawItem.productId.trim() : '';
    const product = catalogById.get(productId);
    if (!product) {
      return {
        ok: false,
        error: `Menu item "${productId || 'unknown'}" is unavailable or unrecognized.`,
      };
    }

    const quantity = Number(rawItem.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return {
        ok: false,
        error: `Invalid quantity for "${product.name}". Must be between 1 and 50.`,
      };
    }

    // Validate flavour if product requires one
    let selectedFlavour: string | undefined;
    if (product.flavours && product.flavours.length > 0) {
      const flavour = typeof rawItem.flavour === 'string' ? rawItem.flavour.trim() : '';
      if (!product.flavours.includes(flavour)) {
        return {
          ok: false,
          error: `Please select a valid flavour for "${product.name}".`,
        };
      }
      selectedFlavour = flavour;
    }

    // Validate drink type if product requires one
    let selectedDrinkType: string | undefined;
    if (product.drinkTypes && product.drinkTypes.length > 0) {
      const drinkType =
        typeof rawItem.drinkType === 'string' ? rawItem.drinkType.trim() : '';
      if (!product.drinkTypes.includes(drinkType)) {
        return {
          ok: false,
          error: `Please select a valid drink type for "${product.name}".`,
        };
      }
      selectedDrinkType = drinkType;
    }

    // Validate size and derive authoritative PKR unit price
    let selectedSize: string | undefined;
    let unitPrice = 0;

    if (product.sizes && product.sizes.length > 0) {
      const sizeLabel = typeof rawItem.size === 'string' ? rawItem.size.trim() : '';
      const matchedSize = product.sizes.find((s) => s.label === sizeLabel);
      if (!matchedSize) {
        return {
          ok: false,
          error: `Please select a valid size for "${product.name}".`,
        };
      }
      selectedSize = matchedSize.label;
      unitPrice = matchedSize.price;
    } else if (typeof product.fixedPrice === 'number' && product.fixedPrice > 0) {
      unitPrice = product.fixedPrice;
    } else {
      return {
        ok: false,
        error: `Pricing configuration missing for "${product.name}".`,
      };
    }

    const lineTotal = unitPrice * quantity;
    subtotal += lineTotal;

    const validatedLine: ValidatedOrderItem = {
      productId: product.id,
      name: product.name,
      unitPrice,
      quantity,
      lineTotal,
    };
    if (selectedSize) validatedLine.size = selectedSize;
    if (selectedFlavour) validatedLine.flavour = selectedFlavour;
    if (selectedDrinkType) validatedLine.drinkType = selectedDrinkType;

    validatedItems.push(validatedLine);
  }

  return {
    ok: true,
    value: {
      customerName,
      ...(customerPhone ? { customerPhone } : {}),
      ...(pickupNotes ? { pickupNotes } : {}),
      items: validatedItems,
      subtotal,
      totalAmount: subtotal,
      currency: 'PKR',
      fulfillmentType: 'PICKUP_ONLY',
    },
  };
}
