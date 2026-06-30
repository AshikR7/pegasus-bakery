const STATUS_COLORS = {
  pending: "warning",
  preparing: "info",
  ready: "primary",
  completed: "success",
  cancelled: "danger",
};

export function StatusBadge({ status }) {
  const label = status.replace("_", " ");
  return (
    <span className={`badge bg-${STATUS_COLORS[status] || "secondary"} status-badge text-capitalize`}>
      {label}
    </span>
  );
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString();
}

export function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}
