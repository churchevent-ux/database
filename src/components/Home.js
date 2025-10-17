import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../images/church logo2.png";
import { auth, db } from "../firebase/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const Home = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 600);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

const handleLogin = async (e) => {
  e.preventDefault();
  if (!email || !password) {
    alert("Enter email and password");
    return;
  }
  setLoading(true);

  try {
    // Sign in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch user role from Firestore (dbusers collection)
    const userDoc = await getDoc(doc(db, "dbusers", user.uid));
    if (!userDoc.exists()) {
      alert("User role not assigned. Contact admin.");
      setLoading(false);
      return;
    }

    const role = userDoc.data().role;

    // Redirect to /dashboard (parent route) instead of /dashboard/superadmin
    navigate("/dashboard");

  } catch (error) {
    alert("Login failed: " + error.message);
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
        backgroundColor: "#f0f0f0",
        padding: isMobile ? "15px" : "40px",
        fontFamily: "'Segoe UI', sans-serif"
      }}
    >
      <div
        style={{
          width: isMobile ? "100%" : "400px",
          padding: isMobile ? "25px 20px" : "40px 35px",
          backgroundColor: "#fff",
          borderRadius: "20px",
          textAlign: "center",
          boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
        }}
      >
        <img
          src={Logo}
          alt="Logo"
          style={{
            width: isMobile ? "70px" : "100px",
            borderRadius: "50%",
            marginBottom: "15px"
          }}
        />
        <h2 style={{ fontSize: isMobile ? "18px" : "22px" }}>Charis Malayalam Dubai</h2>
        <p style={{ fontSize: isMobile ? "12px" : "14px", color: "#555" }}>St. Mary’s Church, Dubai</p>

        <form
          onSubmit={handleLogin}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: isMobile ? "12px" : "15px",
            marginTop: isMobile ? "20px" : "25px"
          }}
        >
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: "100%",
              padding: isMobile ? "10px" : "12px",
              borderRadius: "10px",
              border: "1px solid #ccc",
              fontSize: isMobile ? "14px" : "16px",
              boxSizing: "border-box"
            }}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              width: "100%",
              padding: isMobile ? "10px" : "12px",
              borderRadius: "10px",
              border: "1px solid #ccc",
              fontSize: isMobile ? "14px" : "16px",
              boxSizing: "border-box"
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: isMobile ? "10px" : "12px",
              borderRadius: "50px",
              border: "none",
              background: "linear-gradient(90deg, #4facfe, #00f2fe)",
              color: "#fff",
              cursor: "pointer",
              fontSize: isMobile ? "15px" : "17px",
              fontWeight: "bold",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => (e.target.style.transform = "scale(1.02)")}
            onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Home;
