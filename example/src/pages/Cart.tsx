import { Link } from "react-router-dom";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";
import { useCart } from "../CartContext";

export default function Cart() {
  const { items, removeItem, total } = useCart();
  const trackPageview = useAction(api.functions.trackPageview);

  useEffect(() => {
    trackPageview({ url: "/cart", title: "Shopping Cart", referrer: document.referrer || undefined });
  }, [trackPageview]);

  return (
    <div>
      <h1>Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">Browse products</Link>
        </div>
      ) : (
        <>
          <table className="cart-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.product.slug}>
                  <td>
                    <span className="cart-item-emoji">{item.product.emoji}</span>
                    {item.product.name}
                  </td>
                  <td>{item.quantity}</td>
                  <td>${(item.product.price * item.quantity).toFixed(2)}</td>
                  <td>
                    <button
                      className="btn btn-small btn-danger"
                      onClick={() => removeItem(item.product.slug)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cart-footer">
            <div className="cart-total">Total: ${total.toFixed(2)}</div>
            <Link to="/checkout" className="btn btn-primary">
              Proceed to checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
