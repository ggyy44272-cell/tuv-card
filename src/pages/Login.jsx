import { useState } from "react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // ১. সুপার অ্যাডমিন চেক
    if (username === "admin" && password === "admin123") {
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          username: "admin",
          role: "SUPER_ADMIN",
        })
      );
      window.location.href = "/";
      return;
    }

    // ২. লোকাল স্টোরেজ থেকে সাব অ্যাডমিনদের তালিকা নেওয়া
    const subAdmins = JSON.parse(localStorage.getItem("subAdmins")) || [];

    // ৩. মিল খোঁজা
    const found = subAdmins.find(
      (admin) =>
        admin.username === username && admin.password === password
    );

    if (found) {
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          username: found.username,
          role: "SUB_ADMIN",
          ratePerCard: found.ratePerCard || 0,
        })
      );
      window.location.href = "/";
      return;
    }

    alert("Invalid username or password");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#eef1f5",
        padding: "20px",
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#fff",
          padding: "35px",
          borderRadius: "16px",
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "28px", marginBottom: "8px" }}>
          Admin Login
        </h1>
        <p style={{ marginTop: 0, marginBottom: "25px", color: "#777" }}>
          Demo Card Management System
        </p>

        <label style={{ display: "block", marginBottom: "7px", fontWeight: "700" }}>
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
          style={{
            width: "100%",
            padding: "13px",
            marginBottom: "18px",
            border: "1px solid #d5d9df",
            borderRadius: "8px",
            fontSize: "15px",
          }}
        />

        <label style={{ display: "block", marginBottom: "7px", fontWeight: "700" }}>
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          style={{
            width: "100%",
            padding: "13px",
            marginBottom: "20px",
            border: "1px solid #d5d9df",
            borderRadius: "8px",
            fontSize: "15px",
          }}
        />

        <button
          type="submit"
          style={{
            width: "100%",
            padding: "14px",
            border: "none",
            borderRadius: "8px",
            background: "#111827",
            color: "#fff",
            fontSize: "16px",
            fontWeight: "700",
            cursor: "pointer",
          }}
        >
          Login
        </button>

        <div
          style={{
            marginTop: "25px",
            padding: "15px",
            background: "#f6f7f9",
            borderRadius: "8px",
            fontSize: "13px",
            lineHeight: "1.6",
          }}
        >
          <strong>Demo Login</strong>
          <br />
          Super Admin: admin / admin123
          <br />
          Sub Admin: (created by Super Admin)
        </div>
      </form>
    </div>
  );
}