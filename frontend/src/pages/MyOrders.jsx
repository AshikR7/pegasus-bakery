import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { StatusBadge, formatDate, formatPrice } from "../components/StatusBadge";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Orders</h2>
        <Link to="/products" className="btn btn-bakery">
          Order Again
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {!orders.length ? (
        <div className="card p-4 text-center text-muted">
          <p className="mb-3">You have no orders yet.</p>
          <Link to="/products" className="btn btn-outline-dark">
            Browse Menu
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div className="card p-3 mb-3" key={order.id}>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
              <div>
                <h5 className="mb-1">Order #{order.id}</h5>
                <small className="text-muted">{formatDate(order.created_at)}</small>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <hr />
            <ul className="list-unstyled mb-2">
              {order.items.map((item) => (
                <li key={item.id} className="d-flex justify-content-between small">
                  <span>
                    {item.quantity}x {item.product_name}
                  </span>
                  <span>{formatPrice(item.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between fw-bold">
              <span>Total</span>
              <span>{formatPrice(order.total_amount)}</span>
            </div>
            {order.notes && (
              <p className="small text-muted mt-2 mb-0">Note: {order.notes}</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}
