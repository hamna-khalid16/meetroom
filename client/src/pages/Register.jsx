import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { saveLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      saveLogin(data);
      navigate("/resources");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h2 className="mb-3">Register</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-3" name="name"
          placeholder="Full Name" onChange={handleChange} required />
        <input className="form-control mb-3" type="email" name="email"
          placeholder="Email" onChange={handleChange} required />
        <input className="form-control mb-3" type="password" name="password"
          placeholder="Password (min 6 characters)" onChange={handleChange} required />
        <button className="btn btn-dark w-100">Register</button>
      </form>
    </div>
  );
}
