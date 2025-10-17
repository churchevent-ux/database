import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

const Notification = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const usersRef = collection(db, "users");
        const querySnapshot = await getDocs(usersRef);
        const allNotifications = [];

        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const id = docSnap.id;

          // New user registration notification
          if (data.createdAt) {
            let createdAtDate = data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
            allNotifications.push({
              id: `${id}-register`,
              type: "registration",
              message: `${data.participantName || data.email} registered.`,
              date: createdAtDate,
            });
          }

          // Payment notification
          if (data.payment && data.payment.paidAt) {
            let paidAtDate = data.payment.paidAt.toDate ? data.payment.paidAt.toDate() : new Date(data.payment.paidAt);
            allNotifications.push({
              id: `${id}-payment`,
              type: "payment",
              message: `${data.participantName || data.email} paid AED ${data.payment.amount} via ${data.payment.method}.`,
              date: paidAtDate,
            });
          }
        });

        // Sort notifications newest first
        allNotifications.sort((a, b) => b.date - a.date);
        setNotifications(allNotifications);
      } catch (err) {
        console.error("Error fetching notifications:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  if (loading) return <p style={{ padding: "20px" }}>Loading notifications...</p>;
  if (notifications.length === 0) return <p style={{ padding: "20px" }}>No notifications yet.</p>;

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", maxWidth: "1400px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>Notifications</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              padding: "12px 15px",
              borderRadius: "8px",
              background: n.type === "payment" ? "#d1fae5" : "#e0f2fe",
              borderLeft: n.type === "payment" ? "4px solid #10b981" : "4px solid #3b82f6",
              boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{n.message}</span>
            <span style={{ fontSize: "12px", color: "#6b7280" }}>
              {n.date.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notification;
