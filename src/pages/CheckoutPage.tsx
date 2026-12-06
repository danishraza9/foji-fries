import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
} from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { buildWhatsAppCheckoutUrl, buildWhatsAppOrderMessage } from '@/lib/whatsapp';
import { submitOrderFeedback, submitPickupOrder } from '@/lib/api';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

interface CheckoutPageProps {
  onNavigate: (page: PageId) => void;
}

interface PreparedWhatsAppOrder {
  orderNumber?: string;
  orderId?: string;
  feedbackToken?: string;
  whatsappUrl: string;
  messagePreview: string;
  persisted: boolean;
  serverValidated: boolean;
  popupBlocked: boolean;
}

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const {
    items,
    subtotal,
    total,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupNotes, setPickupNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preparedOrder, setPreparedOrder] = useState<PreparedWhatsAppOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  // Clear stale prepared WhatsApp preview whenever cart contents change
  const cartSignature = items.map((i) => `${i.cartKey}:${i.quantity}:${i.unitPrice}`).join('|');
  useEffect(() => {
    setPreparedOrder(null);
  }, [cartSignature]);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError('Your cart is empty. Please add items from the menu first.');
      return;
    }

    const trimmedName = customerName.trim();
    if (trimmedName.length < 2) {
      setFormError('Please enter your name (at least 2 characters) for pickup.');
      return;
    }

    const trimmedPhone = customerPhone.trim();
    if (trimmedPhone && !/^[+\d\s()-]{7,20}$/.test(trimmedPhone)) {
      setFormError('Please enter a valid phone number or leave the optional field blank.');
      return;
    }

    setSubmitting(true);

    let orderNumber: string | undefined;
    let orderId: string | undefined;
    let feedbackToken: string | undefined;
    let persisted = false;
    let serverValidated = false;
    let authoritativeTotal = total;
    let authoritativeItems = items;

    try {
      const response = await submitPickupOrder({
        customerName: trimmedName,
        customerPhone: trimmedPhone || undefined,
        pickupNotes: pickupNotes.trim() || undefined,
        items: items.map((item) => ({
          productId: item.productId,
          size: item.size,
          flavour: item.flavour,
          drinkType: item.drinkType,
          quantity: item.quantity,
        })),
      });

      orderNumber = response.order.orderNumber;
      orderId = response.order.id;
      feedbackToken = response.feedbackToken;
      persisted = response.persisted;
      serverValidated = true;
      authoritativeTotal = response.order.totalAmount;
      // Use server-validated authoritative prices and labels in the WhatsApp message
      authoritativeItems = response.order.items.map((srvItem, idx) => ({
        cartKey: `srv-${idx}-${srvItem.productId}`,
        productId: srvItem.productId,
        name: srvItem.name,
        category: items[idx]?.category ?? 'fries',
        size: srvItem.size,
        flavour: srvItem.flavour,
        drinkType: srvItem.drinkType,
        unitPrice: srvItem.unitPrice,
        quantity: srvItem.quantity,
      }));
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg && !msg.toLowerCase().includes('fetch') && !msg.includes('500')) {
        setFormError(msg);
        setSubmitting(false);
        return;
      }
    }

    const orderDetails = {
      orderNumber,
      orderId,
      feedbackToken,
      customerName: trimmedName,
      customerPhone: trimmedPhone || undefined,
      pickupNotes: pickupNotes.trim() || undefined,
      items: authoritativeItems,
      totalAmount: authoritativeTotal,
    };

    const whatsappUrl = buildWhatsAppCheckoutUrl(orderDetails);
    const messagePreview = buildWhatsAppOrderMessage(orderDetails);

    // Attempt to open WhatsApp in a new tab; detect if mobile/desktop popup blocker intervened
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    const popupBlocked = !popup;

    setPreparedOrder({
      orderNumber,
      whatsappUrl,
      messagePreview,
      persisted,
      serverValidated,
      popupBlocked,
    });
    setSubmitting(false);

    showToast({
      type: 'info',
      title: popupBlocked ? 'Tap Open WhatsApp below' : 'WhatsApp message ready',
      description: popupBlocked
        ? 'Your browser blocked automatic tab opening. Tap the Open WhatsApp button to send your order.'
        : 'Please send the message in WhatsApp and wait for FOJI FRIES to confirm your pickup order.',
    });
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackSubmitting) return;
    if (!feedbackRating || !feedbackComment.trim()) {
      setFeedbackError('Choose a star rating and enter a comment before submitting.');
      return;
    }
    setFeedbackSubmitting(true);
    setFeedbackError('');
    try {
      let orderId = preparedOrder?.orderId;
      let feedbackToken = preparedOrder?.feedbackToken;
      if (!orderId || !feedbackToken) {
        if (items.length === 0) throw new Error('Add an item to your cart before submitting a review.');
        const orderResponse = await submitPickupOrder({
          customerName: customerName.trim().length >= 2 ? customerName.trim() : 'Guest Reviewer',
          customerPhone: customerPhone.trim() || undefined,
          pickupNotes: pickupNotes.trim() || undefined,
          items: items.map((item) => ({ productId: item.productId, size: item.size, flavour: item.flavour, drinkType: item.drinkType, quantity: item.quantity })),
        });
        if (!orderResponse.persisted) throw new Error('The order could not be saved to SQLite, so the review cannot be attached.');
        orderId = orderResponse.order.id;
        feedbackToken = orderResponse.feedbackToken;
        setPreparedOrder((current) => current ? { ...current, orderId, feedbackToken, persisted: true } : {
          orderId, orderNumber: orderResponse.order.orderNumber, feedbackToken, whatsappUrl: '', messagePreview: '', persisted: true, serverValidated: true, popupBlocked: false,
        });
      }
      await submitOrderFeedback(orderId, { feedbackToken, rating: feedbackRating, comment: feedbackComment.trim(), customerName: feedbackName.trim() || undefined });
      setFeedbackSent(true); setFeedbackError('');
    } catch (err) { setFeedbackError(err instanceof Error ? err.message : 'Could not submit feedback.'); }
    finally { setFeedbackSubmitting(false); }
  };

  const handleCopyMessage = async () => {
    if (!preparedOrder) return;
    try {
      await navigator.clipboard.writeText(preparedOrder.messagePreview);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      showToast({
        type: 'success',
        title: 'Order message copied',
        description: 'You can paste it directly into WhatsApp.',
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Copy unavailable',
        description: 'Please use the Open WhatsApp button below.',
      });
    }
  };

  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      {/* Top Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-cream-border pb-6 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Continue Shopping</span>
          </button>
          <h1 className="mt-2 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
            Pickup Cart &amp; Checkout
          </h1>
          <p className="mt-1.5 text-sm text-charcoal-muted">
            Review your items and send your pickup order to FOJI FRIES via WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart();
              setPreparedOrder(null);
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-burgundy/25 bg-canvas px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy-soft sm:self-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Cart</span>
          </button>
          )}
        </div>
      </div>

      {/* Prominent Pickup Only Policy Banner on Checkout */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-burgundy/30 bg-burgundy-soft/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <Store className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
          <div>
            <p className="text-sm font-bold text-burgundy">{BRAND.pickupPolicy.headline}</p>
            <p className="mt-0.5 text-xs text-charcoal-muted">
              There is no home delivery. All orders must be collected from FOJI FRIES during pickup
              hours.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-canvas px-3 py-1.5 text-xs font-bold text-charcoal shadow-sm">
          <Clock className="h-3.5 w-3.5 text-burgundy" />
          {BRAND.pickupPolicy.hours}
        </span>
      </div>

      {/* Empty Cart State */}
      {items.length === 0 ? (
        <div className="mt-10 cafe-card flex flex-col items-center justify-center p-10 text-center sm:p-14">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-charcoal-subtle">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-bold text-charcoal">
            Your Pickup Cart is Empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-charcoal-muted">
            Add your favourite Flavoured Fries, Cheese Fries, Pizza Fries, Loaded Potato, or
            chilled Drinks from the menu to start a WhatsApp pickup order.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="cafe-btn-primary mt-6"
          >
            Explore Official Menu
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Cart Line Items */}
          <div className="space-y-4 lg:col-span-7">
            <div className="cafe-card p-5 sm:p-6">
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Order Items ({items.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>

              <ul className="mt-4 divide-y divide-cream-border">
                {items.map((item) => {
                  const tags = [item.flavour, item.drinkType, item.size].filter(Boolean);
                  return (
                    <li key={item.cartKey} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-base font-bold text-charcoal">
                          {item.name}
                        </h3>
                        {tags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-cream-border bg-cream px-2.5 py-0.5 text-xs font-medium text-charcoal-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="mt-1 text-xs text-charcoal-muted">
                          Unit Price: {formatPKR(item.unitPrice)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="inline-flex items-center rounded-xl border border-cream-border bg-cream/60">
                          <button
                            type="button"
                            onClick={() => decrementQuantity(item.cartKey)}
                            className="flex h-8 w-8 items-center justify-center text-charcoal hover:text-burgundy"
                            aria-label={`Decrease ${item.name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2rem] text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => incrementQuantity(item.cartKey)}
                            className="flex h-8 w-8 items-center justify-center text-charcoal hover:text-burgundy"
                            aria-label={`Increase ${item.name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="w-24 text-right font-bold text-burgundy">
                          {formatPKR(item.unitPrice * item.quantity)}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.cartKey)}
                          className="rounded-lg p-1.5 text-charcoal-subtle hover:bg-burgundy/10 hover:text-burgundy"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Totals */}
              <div className="mt-4 space-y-2 border-t border-cream-border pt-4 text-sm">
                <div className="flex justify-between text-charcoal-muted">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal-muted">
                  <span>Service Type</span>
                  <span className="font-semibold text-burgundy">Pickup Only (No Delivery)</span>
                </div>
                <div className="flex justify-between border-t border-cream-border pt-3 text-lg font-bold text-charcoal">
                  <span>Total Amount (PKR)</span>
                  <span className="text-burgundy">{formatPKR(total)}</span>
                </div>
              </div>
            </div>

            {/* Post-Launch WhatsApp Confirmation Instructions */}
            {preparedOrder && (
              <div
                role="status"
                className="rounded-2xl border-2 border-gold bg-canvas p-5 shadow-card sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-burgundy" />
                  <div className="space-y-2">
                    <h3 className="font-serif text-xl font-bold text-charcoal">
                      Action Required: Send Your Message in WhatsApp
                    </h3>
                    {preparedOrder.orderNumber && (
                      <p className="text-xs font-semibold text-burgundy">
                        Order Reference: {preparedOrder.orderNumber}{' '}
                        {preparedOrder.persisted
                          ? '• Saved for FOJI FRIES team review'
                          : '• Validated for WhatsApp pickup'}
                      </p>
                    )}
                    <p className="text-sm leading-relaxed text-charcoal-muted">
                      <strong className="text-charcoal">
                        Your order is NOT confirmed just because WhatsApp was opened.
                      </strong>{' '}
                      Please tap <strong>Send</strong> inside WhatsApp and wait for FOJI FRIES to
                      reply and confirm your order and pickup availability.
                    </p>
                  </div>
                </div>

                {/* Formatted message preview */}
                <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl border border-cream-border bg-cream/70 p-4 font-mono text-xs leading-relaxed text-charcoal">
                  {preparedOrder.messagePreview}
                </pre>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <a
                    href={preparedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cafe-btn-primary"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {preparedOrder.popupBlocked ? 'Open WhatsApp Now' : 'Open WhatsApp Again'}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyMessage()}
                    className="cafe-btn-secondary"
                  >
                    {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                    <span>{copied ? 'Copied' : 'Copy Order Message'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setPreparedOrder(null);
                      showToast({
                        type: 'info',
                        title: 'Cart cleared',
                        description: 'Ready for your next FOJI FRIES pickup order.',
                      });
                    }}
                    className="ml-auto text-xs font-semibold text-charcoal-muted underline hover:text-burgundy"
                  >
                    Done — Clear Cart
                  </button>
                </div>
                {preparedOrder.persisted && preparedOrder.orderId && preparedOrder.feedbackToken && (
                  feedbackSent ? <p className="mt-4 rounded-xl bg-cream p-3 text-sm font-semibold text-burgundy">Thank you for your feedback!</p> : <button type="button" onClick={() => setReviewModalOpen(true)} className="cafe-btn-secondary mt-4 px-4 py-2 text-xs">Review</button>
                )}
              </div>
            )}
          </div>
          {reviewModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setReviewModalOpen(false); }}>
              <section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-md space-y-4 rounded-2xl border border-cream-border bg-canvas p-5 shadow-card sm:p-6">
                  <h3 id="review-title" className="font-serif text-xl font-bold text-charcoal">Share your review</h3>
                  {feedbackSent ? <p className="rounded-xl bg-cream p-3 text-sm font-semibold text-burgundy">Thank you for your feedback!</p> : <form onSubmit={(e) => void handleFeedback(e)} className="space-y-3">
                    <h4 className="font-semibold text-charcoal">Give Feedback</h4>
                    <div className="flex gap-1" aria-label="Rating out of five">
                      {[1,2,3,4,5].map((star) => <button key={star} type="button" aria-label={`${star} stars`} aria-pressed={feedbackRating === star} onClick={() => setFeedbackRating(star)} className={`text-2xl ${star <= feedbackRating ? 'text-gold' : 'text-charcoal-subtle'}`}>★</button>)}
                    </div>
                    <input className="cafe-input" maxLength={80} placeholder="Name (optional)" value={feedbackName} onChange={(e) => setFeedbackName(e.target.value)} />
                    <textarea className="cafe-input resize-y" required maxLength={2000} rows={3} placeholder="Tell us about your experience" value={feedbackComment} onChange={(e) => setFeedbackComment(e.target.value)} />
                    {feedbackError && <p role="alert" className="text-xs text-burgundy">{feedbackError}</p>}
                    <button type="submit" disabled={feedbackSubmitting} className="cafe-btn-secondary px-4 py-2 text-xs">{feedbackSubmitting ? 'Submitting…' : 'Submit Feedback'}</button>
                  </form>}
                  <button type="button" onClick={() => setReviewModalOpen(false)} className="text-xs font-semibold text-charcoal-muted underline">Close</button>
              </section>
            </div>
          )}

          {/* Right Column: Customer Details & WhatsApp Submit */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckoutSubmit}
              className="cafe-card sticky top-28 space-y-5 p-5 sm:p-6"
              noValidate
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Customer Pickup Details
                </h2>
                <p className="mt-1 text-xs text-charcoal-muted">
                  Orders are sent to FOJI FRIES WhatsApp ({BRAND.contact.whatsappDisplay}).
                </p>
              </div>

              <div>
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-muted"
                >
                  Your Name <span className="text-burgundy">*</span>
                </label>
                <input
                  id="customerName"
                  name="customerName"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Enter your name"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFormError(null);
                  }}
                  className="cafe-input"
                />
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-muted"
                >
                  Phone Number <span className="font-normal text-charcoal-subtle">(Optional)</span>
                </label>
                <input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. 03001234567"
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setFormError(null);
                  }}
                  className="cafe-input"
                />
              </div>

              <div>
                <label
                  htmlFor="pickupNotes"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-muted"
                >
                  Pickup Notes <span className="font-normal text-charcoal-subtle">(Optional)</span>
                </label>
                <textarea
                  id="pickupNotes"
                  name="pickupNotes"
                  rows={3}
                  maxLength={300}
                  placeholder="Preferred pickup time, spice preference, or special notes..."
                  value={pickupNotes}
                  onChange={(e) => setPickupNotes(e.target.value)}
                  className="cafe-input resize-none"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-burgundy/30 bg-burgundy-soft p-3 text-xs font-medium text-burgundy"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Clear Non-Confirmation Disclaimer */}
              <div className="rounded-xl border border-cream-border bg-cream/70 p-3.5 text-xs leading-relaxed text-charcoal-muted">
                <strong className="text-charcoal">Before You Order:</strong> Clicking the button
                below opens WhatsApp with your formatted pickup order. You must manually press{' '}
                <strong>Send</strong>, and FOJI FRIES must reply to confirm your order and pickup
                availability.
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setReviewModalOpen(true)} className="cafe-btn-secondary w-full py-3.5 text-sm sm:w-auto">Review</button>
              <button
                type="submit"
                disabled={submitting}
                className="cafe-btn-primary w-full py-3.5 text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Validating Pickup Order...</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" />
                    <span>Open WhatsApp ({formatPKR(total)})</span>
                  </>
                )}
              </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
