import { Link } from "react-router-dom";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";
import { products } from "../products";

export default function Home() {
  const trackPageview = useAction(api.functions.trackPageview);

  useEffect(() => {
    trackPageview({ url: window.location.pathname + window.location.search, title: "Bean Store — Home", referrer: document.referrer || undefined });
  }, [trackPageview]);

  return (
    <div>
      <section className="hero">
        <h1>Freshly roasted, tracked in real-time</h1>
        <p>
          This demo store tracks every pageview and event server-side using{" "}
          <strong>convex-umami</strong>. Browse around, then check the{" "}
          <Link to="/dashboard">live analytics dashboard</Link>.
        </p>
      </section>

      <div className="product-grid">
        {products.map((p) => (
          <Link to={`/product/${p.slug}`} key={p.slug} className="product-card">
            <div className="product-emoji">{p.emoji}</div>
            <div className="product-info">
              <h3>{p.name}</h3>
              <span className="product-category">{p.category}</span>
              <span className="product-price">${p.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
