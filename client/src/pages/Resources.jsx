import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Resources() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", type: "room", capacity: 1 });
  const [error, setError] = useState("");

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
    try {
      await api.post("/resources", form);
      setForm({ name: "", type: "room", capacity: 1 });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add");
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/resources/${id}`);
    load();
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Rooms and Desks</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      {user.role === "admin" && (
        <form className="row g-2 mb-4" onSubmit={handleAdd}>
          <div className="col-md-4">
            <input className="form-control" placeholder="Name" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="room">Room</option>
              <option value="desk">Desk</option>
            </select>
          </div>
          <div className="col-md-3">
            <input className="form-control" type="number" min="1" value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
          </div>
          <div className="col-md-2">
            <button className="btn btn-dark w-100">Add</button>
          </div>
        </form>
      )}

      <div className="row">
        {list.map((r) => (
          <div className="col-md-4 mb-3" key={r._id}>
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">{r.name}</h5>
                <p className="card-text mb-2">
                  Type: {r.type} | Capacity: {r.capacity}
                </p>
                {user.role === "admin" && (
                  <button className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(r._id)}>Delete</button>
                )}
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && <p>No rooms or desks yet.</p>}
      </div>
    </div>
  );
}
