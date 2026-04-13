import { Link, useLocation } from "react-router-dom";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";

export default function Confirmation() {
  const location = useLocation();
  const { orderId, total } = (location.state as { orderId?: string; total?: number }) ?? {};
  const trackPageview = useAction(api.functions.trackPageview);

  useEffect(() => {
    trackPageview({ url: "/confirmation", title: "Order Confirmed", referrer: document.referrer || undefined });
  }, [trackPageview]);

  return (
    <div className="confirmation">
      <div className="confirmation-icon">{"\u2705"}</div>
      <h1>Order confirmed!</h1>
      {orderId && (
        <p className="confirmation-details">
          Order <strong>{orderId}</strong> — ${total?.toFixed(2)}
        </p>
      )}
      <p>
        This purchase was tracked server-side. Check the{" "}
        <Link to="/dashboard">analytics dashboard</Link> to see it reflected in
        real-time stats, funnel analysis, and revenue reports.
      </p>
      <div className="confirmation-actions">
        <Link to="/" className="btn btn-primary">Continue shopping</Link>
        <Link to="/dashboard" className="btn btn-secondary">View dashboard</Link>
      </div>
    </div>
  );
}
