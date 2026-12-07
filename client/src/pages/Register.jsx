import { useState } from "react";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(form);
  };

  return (
    <div className="container mt-5" style={{ maxWidth: 400 }}>
      <h2 className="mb-3">Register</h2>
      <form onSubmit={handleSubmit}>
        <input className="form-control mb-3" name="name"
          placeholder="Full Name" onChange={handleChange} required />
        <input className="form-control mb-3" type="email" name="email"
          placeholder="Email" onChange={handleChange} required />
        <input className="form-control mb-3" type="password" name="password"
          placeholder="Password" onChange={handleChange} required />
        <button className="btn btn-dark w-100">Register</button>
      </form>
    </div>
  );
}
