import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { FaEye } from "react-icons/fa";

const Volunteers = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);

  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const snapshot = await getDocs(collection(db, "volunteers"));
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setVolunteers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVolunteers();
  }, []);

  const filteredVolunteers = volunteers.filter(
    (v) =>
      v.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      v.email?.toLowerCase().includes(search.toLowerCase()) ||
      v.phone?.toLowerCase().includes(search.toLowerCase()) ||
      v.volunteerId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: 20, fontFamily: "'Segoe UI', sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: 20, color: "#1f2937" }}>Volunteers</h2>

      {/* Search Input */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Search by name, email, phone or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: 10,
            width: "100%",
            maxWidth: 400,
            borderRadius: 8,
            border: "1px solid #cbd5e1",
            fontSize: 14,
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        />
      </div>

      {/* Volunteer Cards */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40 }}>Loading volunteers...</div>
      ) : filteredVolunteers.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40 }}>No volunteers found</div>
      ) : (
        <div style={styles.cardGrid}>
          {filteredVolunteers.map((vol) => (
            <div key={vol.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={{ margin: 0, fontSize: 16, color: "#111827" }}>{vol.fullName}</h3>
                <FaEye
                  style={{ cursor: "pointer", color: "#3b82f6" }}
                  title="View Details"
                  onClick={() => setSelectedVolunteer(vol)}
                  onMouseOver={(e) => (e.currentTarget.style.color = "#2563eb")}
                  onMouseOut={(e) => (e.currentTarget.style.color = "#3b82f6")}
                />
              </div>
              <div style={styles.cardBody}>
                <p style={styles.infoText}><strong>Email:</strong> {vol.email}</p>
                <p style={styles.infoText}><strong>Phone:</strong> {vol.phone}</p>
                <p style={styles.infoText}><strong>ID:</strong> {vol.volunteerId}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedVolunteer && (
        <div style={styles.modalOverlay} onClick={() => setSelectedVolunteer(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ color: "#111827", marginBottom: 15 }}>{selectedVolunteer.fullName}</h3>
            <div style={styles.detailGrid}>
              <div><strong>Volunteer ID:</strong> {selectedVolunteer.volunteerId}</div>
              <div><strong>Email:</strong> {selectedVolunteer.email}</div>
              <div><strong>Phone:</strong> {selectedVolunteer.phone}</div>
              {selectedVolunteer.age && <div><strong>Age:</strong> {selectedVolunteer.age}</div>}
              {selectedVolunteer.dob && <div><strong>DOB:</strong> {selectedVolunteer.dob}</div>}
              {selectedVolunteer.emergencyName && <div><strong>Emergency Name:</strong> {selectedVolunteer.emergencyName}</div>}
              {selectedVolunteer.emergencyPhone && <div><strong>Emergency Phone:</strong> {selectedVolunteer.emergencyPhone}</div>}
              {selectedVolunteer.preferredLocation && <div><strong>Location:</strong> {selectedVolunteer.preferredLocation}</div>}
              {selectedVolunteer.preferredRole && <div><strong>Role:</strong> {selectedVolunteer.preferredRole}</div>}
              {selectedVolunteer.priorExperience && <div><strong>Prior Experience:</strong> {selectedVolunteer.priorExperience}</div>}
              {selectedVolunteer.tshirtSize && <div><strong>T-Shirt Size:</strong> {selectedVolunteer.tshirtSize}</div>}
              {selectedVolunteer.volunteerAgreement !== undefined && (
                <div><strong>Agreement Signed:</strong> {selectedVolunteer.volunteerAgreement ? "Yes" : "No"}</div>
              )}
              {selectedVolunteer.availableDates?.length > 0 && (
                <div><strong>Available Dates:</strong> {selectedVolunteer.availableDates.join(", ")}</div>
              )}
              {selectedVolunteer.signature && <div><strong>Signature:</strong> {selectedVolunteer.signature}</div>}
            </div>
            <button style={styles.closeButton} onClick={() => setSelectedVolunteer(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

// Styles
const styles = {
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    padding: 15,
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardBody: {},
  infoText: {
    margin: "2px 0",
    fontSize: 14,
    color: "#374151",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 25,
    maxWidth: 500,
    width: "100%",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    maxHeight: "80vh",
    overflowY: "auto",
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 8,
    marginBottom: 15,
  },
  closeButton: {
    backgroundColor: "#3b82f6",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 16px",
    cursor: "pointer",
    fontWeight: 600,
  },
};

export default Volunteers;
