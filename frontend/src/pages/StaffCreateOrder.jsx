import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { formatPrice } from "../components/StatusBadge";

const SOURCES = [
  { value: "walk_in", label: "Walk-in" },
  { value: "phone", label: "Phone" },
  { value: "whatsapp", label: "WhatsApp" },
];

export default function StaffCreateOrder() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    source: "walk_in",
    notes: "",
  });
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const items = Object.values(cart).map(({ product, qty }) => ({
      product_id: product.id,
      quantity: qty,
    }));

    if (!items.length) {
      setError("Add at least one item.");
      return;
    }

    setSubmitting(true);
    try {
      await api.createOrder({ ...form, items });
      navigate("/staff/orders");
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
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2 className="mb-0">New Walk-in Order</h2>
        <Link to="/staff/orders" className="btn btn-outline-secondary btn-sm">
          Back to All Orders
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card p-3">
              <h5>Customer Details</h5>
              <div className="mb-3">
                <label className="form-label">Customer Name</label>
                <input
                  className="form-control"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  required
                  placeholder="e.g. John Smith"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Phone</label>
                <input
                  className="form-control"
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  required
                  placeholder="e.g. 555-1234"
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Order Source</label>
                <select
                  className="form-select"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                >
                  {SOURCES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Notes</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional instructions"
                />
              </div>
            </div>

            <div className="card p-3 mt-3">
              <h5>Cart</h5>
              {!Object.keys(cart).length ? (
                <p className="text-muted small mb-0">No items yet</p>
              ) : (
                <>
                  {Object.values(cart).map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="d-flex justify-content-between align-items-center cart-item"
                    >
                      <span className="small">{product.name}</span>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQty(product.id, -1)}
                        >
                          -
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQty(product.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                  <hr />
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </>
              )}
              <button
                type="submit"
                className="btn btn-bakery w-100 mt-3"
                disabled={submitting || !Object.keys(cart).length}
              >
                {submitting ? "Creating..." : "Create Order"}
              </button>
            </div>
          </div>

          <div className="col-lg-8">
            <h5 className="mb-3">Select Products</h5>
            <div className="row g-3">
              {products.map((p) => (
                <div className="col-md-6" key={p.id}>
                  <div className="card p-3 h-100">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="mb-1">{p.name}</h6>
                        <p className="text-muted small mb-1">{p.description}</p>
                      </div>
                      <strong>{formatPrice(p.price)}</strong>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm mt-2"
                      onClick={() => addToCart(p)}
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
