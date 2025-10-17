import React, { useState } from "react";
import { auth, db } from "../firebase/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";

const AdminRegister = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin"); // default role
  const [loading, setLoading] = useState(false);

  // Default permissions based on role
  const rolePermissions = {
    superadmin: ["dashboard", "users", "reports", "settings"],
    admin: ["dashboard", "users", "reports"],
    operation: ["dashboard", "attendance"],
    staff: ["dashboard"],
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!email || !password || !role) return alert("Fill all fields");
    setLoading(true);

    try {
      // 1️⃣ Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2️⃣ Create Firestore document in "dbusers"
      await setDoc(doc(db, "dbusers", user.uid), {
        email: email,
        role: role,
        permissions: rolePermissions[role] || [],
        createdAt: serverTimestamp(),
        name: email.split("@")[0], // example name
      });

      alert(`User created successfully with role: ${role}`);
      setEmail("");
      setPassword("");
      setRole("admin");
    } catch (error) {
      alert("Registration failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
        fontFamily: "'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          width: "400px",
          padding: "40px",
          backgroundColor: "#fff",
          borderRadius: "20px",
          boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
          textAlign: "center",
        }}
      >
        <h2>Register Admin / Staff</h2>

        <form
          onSubmit={handleRegister}
          style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "20px" }}
        >
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: "12px", borderRadius: "10px", border: "1px solid #ccc" }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: "12px", borderRadius: "10px", border: "1px solid #ccc" }}
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: "12px", borderRadius: "10px", border: "1px solid #ccc" }}
          >
            <option value="superadmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="operation">Operation</option>
            <option value="staff">Staff</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px",
              borderRadius: "50px",
              border: "none",
              background: "linear-gradient(90deg, #4facfe, #00f2fe)",
              color: "#fff",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminRegister;
