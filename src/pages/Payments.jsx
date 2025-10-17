import React, { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";

const Payments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [matchedUsers, setMatchedUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successPopup, setSuccessPopup] = useState(false);
  const [amount, setAmount] = useState(100);
  const [method, setMethod] = useState("Cash");
  const [usersState, setUsersState] = useState([]);
  const [historyDate, setHistoryDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm === "") {
      fetchHistory(historyDate);
    } else {
      handleSearch();
    }
  }, [searchTerm]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const usersRef = collection(db, "users");
      const snapshot = await getDocs(usersRef);
      const allUsers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsersState(allUsers);
      fetchHistory(historyDate, allUsers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setError("");
    setMatchedUsers([]);
    setSelectedUser(null);
    setSuccessPopup(false);

    const results = usersState.filter(
      u =>
        u.participantName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email === searchTerm ||
        u.studentId === searchTerm ||
        u.contactFatherMobile === searchTerm ||
        u.contactMotherMobile === searchTerm
    );

    if (results.length === 0) setError("No users found");
    else if (results.length === 1) setSelectedUser(results[0]);
    else setMatchedUsers(results);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setMatchedUsers([]);
    setAmount(100);
    setMethod("Cash");
    setError("");
    setSuccessPopup(false);
  };

  const handlePay = async () => {
    if (!selectedUser) return;
    try {
      const userRef = doc(db, "users", selectedUser.id);
      const paymentData = { amount: Number(amount), method, paidAt: new Date() };
      await updateDoc(userRef, { payment: paymentData });

      setSelectedUser({ ...selectedUser, payment: paymentData });
      setUsersState(prev => prev.map(u => u.id === selectedUser.id ? { ...u, payment: paymentData } : u));
      setSuccessPopup(true);
      fetchHistory(historyDate);
    } catch (err) {
      console.error(err);
      setError("Failed to record payment");
    }
  };

  const handleClear = () => {
    setSelectedUser(null);
    setMatchedUsers([]);
    setSearchTerm("");
    setAmount(100);
    setMethod("Cash");
    setSuccessPopup(false);
  };

const fetchHistory = (date, users = usersState) => {
  const history = users.filter(u => {
    if (!u.payment || !u.payment.paidAt) return false;

    // Convert Firestore Timestamp to Date if needed
    let paidAtDate;
    if (u.payment.paidAt.toDate) {
      paidAtDate = u.payment.paidAt.toDate(); // Firestore Timestamp
    } else {
      paidAtDate = new Date(u.payment.paidAt); // normal Date or string
    }

    if (isNaN(paidAtDate)) return false; // invalid date safety check

    return paidAtDate.toISOString().slice(0, 10) === date;
  });

  setPaymentHistory(history);
};

  const handleHistoryDateChange = (e) => {
    setHistoryDate(e.target.value);
    fetchHistory(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", maxWidth: "1000px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px" }}>Payments</h2>

      {/* Search + History */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search by Name, Email, Phone, or ID"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyPress}
          style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <button
          onClick={handleSearch}
          style={{ padding: "10px 20px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}
        >
          Search
        </button>
        <button
          onClick={() => setShowHistory(!showHistory)}
          style={{ padding: "10px 20px", background: "#f59e0b", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}
        >
          {showHistory ? "Hide History" : "Show History"}
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Multiple Users */}
      {matchedUsers.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <p>Multiple users found, select one:</p>
          {matchedUsers.map(user => (
            <div
              key={user.id}
              onClick={() => handleSelectUser(user)}
              style={{
                padding: "10px",
                marginBottom: "5px",
                background: "#f3f4f6",
                cursor: "pointer",
                borderRadius: "5px",
                display: "flex",
                justifyContent: "space-between"
              }}
            >
              <span>{user.participantName} - {user.studentId}</span>
              <span style={{ color: user.payment ? "green" : "red" }}>{user.payment ? "Paid" : "Not Paid"}</span>
            </div>
          ))}
        </div>
      )}

      {/* Selected User */}
      {selectedUser && (
        <div style={{ padding: "20px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fff", marginBottom: "20px" }}>
          <h3 style={{ marginBottom: "10px" }}>
            {selectedUser.participantName}{" "}
            {selectedUser.payment ? <span style={{ color: "green", fontWeight: "bold" }}>Paid</span> : <span style={{ color: "red", fontWeight: "bold" }}>Not Paid</span>}
          </h3>
          <p>ID: {selectedUser.studentId}</p>
          <p>Email: {selectedUser.email}</p>

          {!selectedUser.payment && (
            <>
              <div style={{ marginTop: "15px" }}>
                <label>Amount (AED): </label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} style={{ padding: "5px", marginLeft: "10px", width: "80px" }} />
              </div>
              <div style={{ marginTop: "10px" }}>
                <label>Method: </label>
                <select value={method} onChange={e => setMethod(e.target.value)} style={{ padding: "5px", marginLeft: "10px" }}>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                </select>
              </div>
              <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
                <button onClick={handlePay} style={{ padding: "10px 20px", background: "green", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>Mark as Paid</button>
                <button onClick={handleClear} style={{ padding: "10px 20px", background: "#ccc", color: "#000", border: "none", borderRadius: "5px", cursor: "pointer" }}>Clear</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Payment History */}
      {showHistory && (
        <div style={{ marginTop: "20px" }}>
          <h3 style={{ marginBottom: "10px" }}>Payment History</h3>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px", alignItems: "center" }}>
            <input type="date" value={historyDate} onChange={handleHistoryDateChange} style={{ padding: "5px", borderRadius: "5px", border: "1px solid #ccc" }} />
            <button onClick={() => fetchHistory(historyDate)} style={{ padding: "5px 15px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>Show</button>
          </div>
          {paymentHistory.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
                <thead style={{ background: "#f3f4f6" }}>
                  <tr>
                    <th style={{ padding: "10px", textAlign: "left" }}>Name</th>
                    <th style={{ padding: "10px", textAlign: "left" }}>Student ID</th>
                    <th style={{ padding: "10px", textAlign: "left" }}>Amount</th>
                    <th style={{ padding: "10px", textAlign: "left" }}>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map(u => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={{ padding: "10px" }}>{u.participantName}</td>
                      <td style={{ padding: "10px" }}>{u.studentId}</td>
                      <td style={{ padding: "10px" }}>{u.payment?.amount}</td>
                      <td style={{ padding: "10px" }}>{u.payment?.method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p>No payments found for selected date</p>}
        </div>
      )}

      {/* Success Popup */}
      {successPopup && (
        <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "#fff", borderRadius: "10px", padding: "30px", boxShadow: "0 5px 15px rgba(0,0,0,0.3)", zIndex: 1000, maxWidth: "400px", width: "90%", textAlign: "center" }}>
          <h3 style={{ marginBottom: "15px" }}>Payment Recorded</h3>
          <p>{selectedUser.participantName} is paid AED {amount} via {method}</p>
          <div style={{ marginTop: "20px", display: "flex", justifyContent: "center" }}>
            <button onClick={() => setSuccessPopup(false)} style={{ padding: "10px 20px", background: "#3b82f6", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" }}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
