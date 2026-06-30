import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../components/StatusBadge";

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  const addToCart = (product) => {
    setCart((prev) => ({
      ...prev,
      [product.id]: { product, qty: (prev[product.id]?.qty || 0) + 1 },
    }));
  };

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const item = prev[id];
      if (!item) return prev;
      const qty = item.qty + delta;
      if (qty <= 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: { ...item, qty } };
    });
  };

  const cartTotal = Object.values(cart).reduce(
    (sum, { product, qty }) => sum + product.price * qty,
    0
  );

  const handleOrder = async () => {
    if (!user) {
      setError("Please login to place an order.");
      return;
    }
    const items = Object.values(cart).map(({ product, qty }) => ({
      product_id: product.id,
      quantity: qty,
    }));
    if (!items.length) {
      setError("Add at least one item to your cart.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await api.createOrder({ items, notes, source: "web" });
      setCart({});
      setNotes("");
      setMessage("Order placed! Check My Orders for status updates.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  return (
    <div className="row">
      <div className="col-lg-8">
        <h2 className="mb-4">Our Menu</h2>
        <div className="row g-3">
          {products.map((p) => (
            <div className="col-md-6" key={p.id}>
              <div className="card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="mb-1">{p.name}</h5>
                    <p className="text-muted small mb-2">{p.description}</p>
                    <span className="badge bg-light text-dark">{p.category_name}</span>
                  </div>
                  <strong>{formatPrice(p.price)}</strong>
                </div>
                <button className="btn btn-outline-dark btn-sm mt-3" onClick={() => addToCart(p)}>
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="col-lg-4">
        <div className="card p-3 sticky-top" style={{ top: "1rem" }}>
          <h4>Your Cart</h4>
          {message && <div className="alert alert-success small">{message}</div>}
          {error && <div className="alert alert-danger small">{error}</div>}

          {!Object.keys(cart).length ? (
            <p className="text-muted small">Cart is empty</p>
          ) : (
            <>
              {Object.values(cart).map(({ product, qty }) => (
                <div className="cart-item d-flex justify-content-between align-items-center" key={product.id}>
                  <div>
                    <div>{product.name}</div>
                    <small className="text-muted">{formatPrice(product.price)} each</small>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQty(product.id, -1)}>
                      -
                    </button>
                    <span>{qty}</span>
                    <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQty(product.id, 1)}>
                      +
                    </button>
                  </div>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </>
          )}

          <div className="mb-3">
            <label className="form-label small">Special notes</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. no nuts, pickup at 3pm"
            />
          </div>

          {user ? (
            <button className="btn btn-bakery w-100" onClick={handleOrder} disabled={submitting}>
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          ) : (
            <Link to="/login" className="btn btn-bakery w-100">
              Login to Order
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
