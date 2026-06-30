import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { StatusBadge, formatDate, formatPrice } from "../components/StatusBadge";

const STATUSES = ["pending", "preparing", "ready", "completed", "cancelled"];

const SOURCE_LABELS = {
  walk_in: "Walk-in",
  phone: "Phone",
  whatsapp: "WhatsApp",
  web: "Website",
};

export default function StaffOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = (status = filter) => {
    setLoading(true);
    api
      .getOrders(status || undefined)
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleFilter = (status) => {
    setFilter(status);
    loadOrders(status);
  };

  const updateStatus = async (id, status) => {
    try {
      await api.updateOrderStatus(id, status);
      loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="mb-1">All Orders</h2>
          <p className="text-muted small mb-0">
            Every order from walk-in, phone, WhatsApp, and website
          </p>
        </div>
        <Link to="/staff/new-order" className="btn btn-bakery">
          + New Walk-in Order
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="btn-group mb-4 flex-wrap">
        <button
          className={`btn btn-sm ${!filter ? "btn-dark" : "btn-outline-dark"}`}
          onClick={() => handleFilter("")}
        >
          All ({!filter && !loading ? orders.length : "..."})
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => handleFilter(s)}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status" />
        </div>
      ) : !orders.length ? (
        <div className="card p-4 text-center text-muted">
          <p className="mb-3">No orders found.</p>
          <Link to="/staff/new-order" className="btn btn-bakery">
            Create Walk-in Order
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="card p-3 mb-3" key={order.id}>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <h5 className="mb-1">
                  Order #{order.id} — {order.customer_name}
                </h5>
                <small className="text-muted d-block">{order.customer_phone}</small>
                <small className="text-muted">{formatDate(order.created_at)}</small>
              </div>
              <div className="d-flex gap-2 align-items-center flex-wrap">
                <span className="badge bg-light text-dark border">
                  {SOURCE_LABELS[order.source] || order.source}
                </span>
                <StatusBadge status={order.status} />
              </div>
            </div>
            <hr />
            <ul className="list-unstyled small mb-2">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity}x {item.product_name} — {formatPrice(item.subtotal)}
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <strong>Total: {formatPrice(order.total_amount)}</strong>
              <select
                className="form-select form-select-sm w-auto"
                value={order.status}
                onChange={(e) => updateStatus(order.id, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {order.notes && <p className="small text-muted mt-2 mb-0">Note: {order.notes}</p>}
          </div>
        ))
      )}
    </div>
  );
}
