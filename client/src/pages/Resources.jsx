import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Resources() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", type: "room", capacity: 1 });
  const [typeFilter, setTypeFilter] = useState("");
  const [minCapacity, setMinCapacity] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/resources");
      setList(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.name.trim()) return setError("Name is required");
    if (form.capacity < 1) return setError("Capacity must be at least 1");
    try {
      await api.post("/resources", { ...form, name: form.name.trim() });
      setForm({ name: "", type: "room", capacity: 1 });
      setSuccess("Added successfully");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/resources/${id}`);
      setSuccess("Deleted");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete");
    }
  };

  const shown = list.filter(
    (r) =>
      (!typeFilter || r.type === typeFilter) &&
      (!minCapacity || r.capacity >= Number(minCapacity))
  );

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Rooms and Desks</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {user.role === "admin" && (
        <form className="row g-2 mb-4" onSubmit={handleAdd}>
          <div className="col-12 col-md-4">
            <input className="form-control" placeholder="Name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="col-6 col-md-3">
            <select className="form-select" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="room">Room</option>
              <option value="desk">Desk</option>
            </select>
          </div>
          <div className="col-6 col-md-3">
            <input className="form-control" type="number" min="1" value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
          </div>
          <div className="col-12 col-md-2">
            <button className="btn btn-dark w-100">Add</button>
          </div>
        </form>
      )}

      <div className="row g-2 mb-3">
        <div className="col-6 col-md-3">
          <select className="form-select" value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="room">Rooms</option>
            <option value="desk">Desks</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <input className="form-control" type="number" min="1"
            placeholder="Min capacity" value={minCapacity}
            onChange={(e) => setMinCapacity(e.target.value)} />
        </div>
      </div>

      <div className="row">
        {shown.map((r) => (
          <div className="col-12 col-md-6 col-lg-4 mb-3" key={r._id}>
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{r.name}</h5>
                <p className="card-text mb-3">
                  <span className="badge bg-secondary me-2">{r.type}</span>
                  Capacity: {r.capacity}
                </p>
                <Link className="btn btn-sm btn-dark me-2" to={`/book/${r._id}`}>Book</Link>
                {user.role === "admin" && (
                  <button className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(r._id)}>Delete</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {shown.length === 0 && <p>No rooms or desks found.</p>}
      </div>
    </div>
  );
}
