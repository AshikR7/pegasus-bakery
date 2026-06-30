import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, isStaff } = useAuth();

  return (
    <div className="hero text-center">
      <h1 className="display-5 fw-bold mb-3">Welcome to Sweet Crust Bakery</h1>
      <p className="lead text-muted mb-4">
        Fresh breads, pastries, and cakes — order online and track your order in real time.
      </p>
      <div className="d-flex gap-2 justify-content-center flex-wrap">
        <Link to="/products" className="btn btn-bakery btn-lg">
          Browse Menu
        </Link>
        {user ? (
          <Link to="/my-orders" className="btn btn-outline-dark btn-lg">
            My Orders
          </Link>
        ) : (
          <Link to="/register" className="btn btn-outline-dark btn-lg">
            Create Account
          </Link>
        )}
        {isStaff && (
          <Link to="/staff" className="btn btn-outline-secondary btn-lg">
            Staff Dashboard
          </Link>
        )}
      </div>

      <div className="row mt-5 g-3 text-start">
        <div className="col-md-4">
          <div className="card p-3 h-100">
            <h5>For Customers</h5>
            <p className="text-muted mb-0 small">
              Register, place orders from the menu, and check status anytime without calling the shop.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 h-100">
            <h5>For Staff</h5>
            <p className="text-muted mb-0 small">
              See all pending orders, update status as you prepare them, and never miss a walk-in or WhatsApp order.
            </p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 h-100">
            <h5>For the Owner</h5>
            <p className="text-muted mb-0 small">
              Daily order count, revenue, and popular products at a glance to plan baking schedules.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
