import { useNavigate, Link } from "react-router-dom";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect, useState } from "react";
import { useCart } from "../CartContext";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const trackPageview = useAction(api.functions.trackPageview);
  const trackEvent = useAction(api.functions.trackEvent);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    trackPageview({ url: "/checkout", title: "Checkout", referrer: document.referrer || undefined });
    trackEvent({
      eventName: "checkout_start",
      url: "/checkout",
      data: { cartTotal: total, itemCount: items.length },
    });
  }, [trackPageview, trackEvent, total, items.length]);

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <h1>Checkout</h1>
        <p>Nothing to checkout.</p>
        <Link to="/" className="btn btn-primary">Browse products</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

    await trackEvent({
      eventName: "purchase",
      url: "/confirmation",
      data: {
        orderId,
        revenue: total,
        currency: "USD",
        items: items.map((i) => ({
          product: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
        })),
      },
    });

    clearCart();
    navigate("/confirmation", { state: { orderId, total } });
  };

  return (
    <div>
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h3>Shipping details</h3>
          <div className="form-row">
            <input type="text" placeholder="Full name" defaultValue="Jane Doe" required />
          </div>
          <div className="form-row">
            <input type="email" placeholder="Email" defaultValue="jane@example.com" required />
          </div>
          <div className="form-row">
            <input type="text" placeholder="Address" defaultValue="123 Coffee St" required />
          </div>
          <h3>Payment</h3>
          <div className="form-row">
            <input type="text" placeholder="Card number" defaultValue="4242 4242 4242 4242" required />
          </div>
          <div className="form-row-split">
            <input type="text" placeholder="MM/YY" defaultValue="12/28" required />
            <input type="text" placeholder="CVC" defaultValue="123" required />
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={submitting}>
            {submitting ? "Processing..." : `Pay $${total.toFixed(2)}`}
          </button>
        </form>
        <div className="checkout-summary">
          <h3>Order summary</h3>
          {items.map((item) => (
            <div key={item.product.slug} className="checkout-item">
              <span>
                {item.product.emoji} {item.product.name} x{item.quantity}
              </span>
              <span>${(item.product.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="checkout-item checkout-total">
            <strong>Total</strong>
            <strong>${total.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
