import { useEffect, useState } from "react";
import api from "../api";

const fmt = (h) => `${String(h).padStart(2, "0")}:00`;

export default function AllBookings() {
  const [list, setList] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/bookings");
      setList(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    setError("");
    setSuccess("");
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setSuccess("Booking cancelled");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel");
    }
  };

  const shown = list.filter(
    (b) =>
      (!dateFilter || b.date === dateFilter) &&
      (!typeFilter || b.resource?.type === typeFilter) &&
      (!statusFilter || b.status === statusFilter)
  );

  return (
    <div className="container mt-4">
      <h2 className="mb-3">All Bookings</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-2 mb-3">
        <div className="col-12 col-md-3">
          <input className="form-control" type="date" value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)} />
        </div>
        <div className="col-6 col-md-3">
          <select className="form-select" value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="room">Rooms</option>
            <option value="desk">Desks</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select className="form-select" value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered align-middle">
          <thead className="table-light">
            <tr>
              <th>User</th>
              <th>Resource</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b._id}>
                <td>{b.user?.name}<br /><small className="text-muted">{b.user?.email}</small></td>
                <td>{b.resource?.name || "Deleted"}</td>
                <td>{b.date}</td>
                <td>{fmt(b.startTime)} - {fmt(b.endTime)}</td>
                <td>
                  <span className={`badge ${b.status === "active" ? "bg-success" : "bg-secondary"}`}>
                    {b.status}
                  </span>
                </td>
                <td>
                  {b.status === "active" && (
                    <button className="btn btn-sm btn-outline-danger"
                      onClick={() => cancel(b._id)}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan="6" className="text-center">No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
