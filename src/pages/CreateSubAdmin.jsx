import { useState } from "react";

export default function CreateSubAdmin({ onCreated }) {
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    password: "",
    ratePerCard: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.ratePerCard) {
      alert("Username, Password and Rate Per Card are required");
      return;
    }

    const newAdmin = {
      id: Date.now(),
      fullName: form.fullName || form.username,
      username: form.username,
      password: form.password,
      ratePerCard: parseFloat(form.ratePerCard) || 0,
      role: "SUB_ADMIN",
      createdAt: new Date().toISOString(),
      enabled: true,
      balance: 0,
      totalEarned: 0,
      totalCards: 0,
    };

    // লোকাল স্টোরেজ আপডেট
    const existing = JSON.parse(localStorage.getItem("subAdmins")) || [];
    localStorage.setItem("subAdmins", JSON.stringify([...existing, newAdmin]));

    setForm({ fullName: "", username: "", password: "", ratePerCard: "" });
    if (onCreated) onCreated(newAdmin);
    alert(`Sub Admin "${newAdmin.username}" created successfully!`);
  };

  return (
    <div className="panel">
      <h2>👤 Create Sub Admin</h2>
      <form onSubmit={handleSubmit} className="subadmin-form">
        <div className="form-grid">
          <input
            type="text"
            name="fullName"
            placeholder="Full Name (optional)"
            value={form.fullName}
            onChange={handleChange}
          />
          <input
            type="text"
            name="username"
            placeholder="Username *"
            value={form.username}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password *"
            value={form.password}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="ratePerCard"
            placeholder="Rate Per Card (SAR) *"
            value={form.ratePerCard}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
          />
        </div>
        <button type="submit" className="create-button">
          <i className="fas fa-user-plus"></i> Create Account
        </button>
      </form>
    </div>
  );
}