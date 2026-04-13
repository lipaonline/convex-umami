import { useParams, Link, useNavigate } from "react-router-dom";
import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";
import { getProduct } from "../products";
import { useCart } from "../CartContext";

export default function Product() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProduct(slug ?? "");
  const { addItem } = useCart();
  const navigate = useNavigate();
  const trackPageview = useAction(api.functions.trackPageview);
  const trackEvent = useAction(api.functions.trackEvent);

  useEffect(() => {
    if (!product) return;
    trackPageview({ url: `/product/${product.slug}`, title: product.name, referrer: document.referrer || undefined });
    trackEvent({
      eventName: "product_view",
      url: `/product/${product.slug}`,
      data: { product: product.name, price: product.price, category: product.category },
    });
  }, [product, trackPageview, trackEvent]);

  if (!product) {
    return (
      <div className="not-found">
        <h2>Product not found</h2>
        <Link to="/">Back to shop</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem(product);
    trackEvent({
      eventName: "add_to_cart",
      url: `/product/${product.slug}`,
      data: { product: product.name, price: product.price, quantity: 1 },
    });
    navigate("/cart");
  };

  return (
    <div className="product-detail">
      <Link to="/" className="back-link">{"\u2190"} Back to shop</Link>
      <div className="product-detail-content">
        <div className="product-detail-emoji">{product.emoji}</div>
        <div className="product-detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-description">{product.description}</p>
          <div className="product-detail-price">${product.price}</div>
          <button className="btn btn-primary" onClick={handleAddToCart}>
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
