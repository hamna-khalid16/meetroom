import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
const fmt = (h) => `${String(h).padStart(2, "0")}:00`;
const localToday = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export default function Book() {
  const { id } = useParams();
  const [resource, setResource] = useState(null);
  const [date, setDate] = useState(localToday());
  const [booked, setBooked] = useState([]);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get("/resources")
      .then(({ data }) => setResource(data.find((r) => r._id === id) || false))
      .catch(() => setError("Could not load resource"));
  }, [id]);

  const loadSlots = async () => {
    try {
      const { data } = await api.get("/bookings/availability", {
        params: { resourceId: id, date },
      });
      setBooked(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load slots");
    }
  };

  useEffect(() => {
    setSelected([]);
    loadSlots();
  }, [id, date]);

  const isBooked = (h) => booked.some((b) => b.startTime <= h && b.endTime > h);
  const isPast = (h) =>
    date === localToday() && h <= new Date().getHours();
  const isDisabled = (h) => isBooked(h) || isPast(h);

  const toggle = (h) => {
    if (isDisabled(h)) return;
    setError("");
    setSuccess("");
    setSelected((prev) =>
      prev.includes(h)
        ? prev.filter((x) => x !== h)
        : [...prev, h].sort((a, b) => a - b)
    );
  };

  const handleBook = async () => {
    setError("");
    setSuccess("");
    if (selected.length === 0) return setError("Please select at least one time slot");
    const consecutive = selected.every((h, i) => i === 0 || h === selected[i - 1] + 1);
    if (!consecutive) return setError("Please select consecutive time slots");
    const start = selected[0];
    const end = selected[selected.length - 1] + 1;
    try {
      await api.post("/bookings", { resourceId: id, date, startTime: start, endTime: end });
      setSuccess(`Booked ${resource.name} on ${date}, ${fmt(start)} to ${fmt(end)}`);
      setSelected([]);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
    }
    loadSlots();
  };

  if (resource === false) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">Resource not found.</div>
        <Link to="/resources">Back to list</Link>
      </div>
    );
  }
  if (!resource) return <div className="container mt-4">Loading...</div>;

  return (
    <div className="container mt-4" style={{ maxWidth: 800 }}>
      <Link to="/resources">&larr; Back</Link>
      <h2 className="mt-2">{resource.name}</h2>
      <p className="text-muted">
        {resource.type} | Capacity: {resource.capacity}
      </p>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="mb-3" style={{ maxWidth: 250 }}>
        <label className="form-label">Date</label>
        <input className="form-control" type="date" value={date} min={localToday()}
          onChange={(e) => setDate(e.target.value || localToday())} />
      </div>

      <p className="mb-2">Select one or more consecutive hours:</p>
      <div className="d-flex flex-wrap gap-2 mb-2">
        {HOURS.map((h) => {
          const booked_ = isBooked(h);
          const past = isPast(h);
          const sel = selected.includes(h);
          let cls = "btn-outline-success";
          if (booked_) cls = "btn-danger";
          else if (past) cls = "btn-outline-secondary";
          else if (sel) cls = "btn-success";
          return (
            <button key={h} type="button" className={`btn ${cls}`}
              style={{ minWidth: 120 }} disabled={isDisabled(h)}
              onClick={() => toggle(h)}>
              {fmt(h)} - {fmt(h + 1)}
              <div style={{ fontSize: 11 }}>
                {booked_ ? "Booked" : past ? "Passed" : sel ? "Selected" : "Free"}
              </div>
            </button>
          );
        })}
      </div>

      <button className="btn btn-dark mt-2" onClick={handleBook}>
        Confirm Booking
      </button>
    </div>
  );
}
