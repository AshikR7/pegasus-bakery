import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatPrice } from "../components/StatusBadge";

export default function StaffDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2>Owner Dashboard</h2>
        <div className="d-flex gap-2">
          <Link to="/staff/new-order" className="btn btn-outline-dark">
            New Order
          </Link>
          <Link to="/staff/orders" className="btn btn-bakery">
            All Orders
          </Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card p-3 stat-card">
            <div className="text-muted small">Today's Orders</div>
            <div className="display-6">{data.today_orders_count}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 stat-card">
            <div className="text-muted small">Today's Revenue</div>
            <div className="display-6">{formatPrice(data.today_revenue)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 stat-card">
            <div className="text-muted small">Pending Orders</div>
            <div className="display-6">{data.pending_orders}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 stat-card">
            <div className="text-muted small">Available Products</div>
            <div className="display-6">{data.total_products}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="card p-3">
            <h5>Active Orders by Status</h5>
            {Object.keys(data.status_breakdown).length === 0 ? (
              <p className="text-muted small mb-0">No active orders</p>
            ) : (
              <ul className="list-group list-group-flush">
                {Object.entries(data.status_breakdown).map(([status, count]) => (
                  <li key={status} className="list-group-item d-flex justify-content-between text-capitalize">
                    {status.replace("_", " ")}
                    <span className="badge bg-secondary">{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3">
            <h5>Popular Products (30 days)</h5>
            {!data.popular_products.length ? (
              <p className="text-muted small mb-0">No data yet</p>
            ) : (
              <ul className="list-group list-group-flush">
                {data.popular_products.map((p) => (
                  <li key={p.name} className="list-group-item d-flex justify-content-between">
                    {p.name}
                    <span className="badge bg-bakery bg-secondary">{p.quantity} sold</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
