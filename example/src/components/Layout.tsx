import { Link, Outlet } from "react-router-dom";
import { useCart } from "../CartContext";

export default function Layout() {
  const { itemCount } = useCart();

  return (
    <div className="layout">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <span className="logo-emoji">{"\u2615"}</span> Bean Store
          </Link>
          <nav className="nav">
            <Link to="/">Shop</Link>
            <Link to="/cart">
              Cart{itemCount > 0 && <span className="badge">{itemCount}</span>}
            </Link>
            <Link to="/dashboard" className="nav-dashboard">
              Dashboard
            </Link>
          </nav>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>
          Powered by{" "}
          <a href="https://github.com/lipaonline/convex-umami" target="_blank" rel="noopener">
            convex-umami
          </a>{" "}
          — every interaction on this page is tracked server-side and displayed in the{" "}
          <Link to="/dashboard">live dashboard</Link>.
        </p>
      </footer>
    </div>
  );
}
