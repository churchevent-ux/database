import React, { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, doc, query, orderBy } from "firebase/firestore";
import { db } from "../firebase/firebase";
import Modal from "react-modal";

const eventLocations = [
  "Main Auditorium",
  "Outdoor Stage",
  "Kids Activity Zone",
  "Parking & Traffic",
  "Registration Desk",
  "Backstage / Green Room",
];

const eventDates = ["2025-12-28", "2025-12-29", "2025-12-30"];

const VolunteerDashboard = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [selectedVolunteers, setSelectedVolunteers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);

  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const q = query(collection(db, "volunteers"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(v => v.volunteerAgreement);
        setVolunteers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVolunteers();
  }, []);

  // Toggle single volunteer selection
  const toggleSelect = (id) => {
    setSelectedVolunteers(prev =>
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  // Change location for selected volunteers
  const bulkUpdateLocation = async (location) => {
    for (let id of selectedVolunteers) {
      const volunteerRef = doc(db, "volunteers", id);
      await updateDoc(volunteerRef, { assignedLocation: location });
    }
    setVolunteers(prev =>
      prev.map(v =>
        selectedVolunteers.includes(v.id) ? { ...v, assignedLocation: location } : v
      )
    );
    setSelectedVolunteers([]);
  };

  const openModal = volunteer => {
    setSelectedVolunteer(volunteer);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedVolunteer(null);
    setModalOpen(false);
  };

  const filteredVolunteers = volunteers
    .filter(v =>
      v.fullName.toLowerCase().includes(search.toLowerCase()) ||
      v.email?.toLowerCase().includes(search.toLowerCase()) ||
      v.phone?.includes(search)
    )
    .filter(v => (filterDate ? v.availableDates.includes(filterDate) : true))
    .filter(v => (filterLocation ? v.assignedLocation === filterLocation : true));

  if (loading) return <div style={{ textAlign: "center", padding: 50 }}>Loading...</div>;

  return (
    <div style={{ padding: 20, fontFamily: "Segoe UI, sans-serif" }}>
      <h2 style={{ textAlign: "center", marginBottom: 20, color: "#2e8b57" }}>
    Volunteer Counter Selection
      </h2>

      {/* Filters & Bulk Actions */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20, alignItems: "center" }}>
        <input
          type="text"
          placeholder="Search by name, email, or phone"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ padding: 10, flex: 1, minWidth: 180, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <select value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ padding: 10, borderRadius: 8 }}>
          <option value="">-- Filter by Date --</option>
          {eventDates.map(d => (
            <option key={d} value={d}>
              {new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </option>
          ))}
        </select>
        <select value={filterLocation} onChange={e => setFilterLocation(e.target.value)} style={{ padding: 10, borderRadius: 8 }}>
          <option value="">-- Filter by Location --</option>
          {eventLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
        </select>

        {selectedVolunteers.length > 0 && (
          <select
            style={{ padding: 10, borderRadius: 8 }}
            onChange={e => bulkUpdateLocation(e.target.value)}
            defaultValue=""
          >
            <option value="">-- Assign Location to Selected --</option>
            {eventLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        )}

        <button
          style={{
            padding: "10px 20px",
            background: "#2e8b57",
            color: "#fff",
            borderRadius: 8,
            cursor: "pointer"
          }}
          onClick={() => alert("Redirect to Add Volunteer")}
        >
          Add Volunteer
        </button>
      </div>

      {/* Volunteer Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {filteredVolunteers.map(v => (
          <div key={v.id} style={{
            borderRadius: 12,
            background: "#f9f9f9",
            padding: 15,
            boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            border: selectedVolunteers.includes(v.id) ? "2px solid #2e8b57" : "1px solid #ddd",
            transition: "0.2s"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, color: "#2e8b57" }}>{v.fullName}</h3>
              <input type="checkbox" checked={selectedVolunteers.includes(v.id)} onChange={() => toggleSelect(v.id)} />
            </div>
            <p style={{ margin: "4px 0", fontSize: 13 }}><strong>Email:</strong> {v.email}</p>
            <p style={{ margin: "4px 0", fontSize: 13 }}><strong>Phone:</strong> {v.phone}</p>
            <p style={{ margin: "4px 0", fontSize: 13 }}><strong>Age:</strong> {v.age}</p>

            {/* Dates */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {v.availableDates?.map(d => (
                <span key={d} style={{
                  padding: "4px 8px",
                  background: "#87cefa",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "#fff"
                }}>
                  {new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              ))}
            </div>

            {/* Assigned Location */}
            <div style={{ marginTop: 10 }}>
              <select
                value={v.assignedLocation || ""}
                onChange={e => updateDoc(doc(db, "volunteers", v.id), { assignedLocation: e.target.value }).then(() => setVolunteers(prev => prev.map(vol => vol.id === v.id ? { ...vol, assignedLocation: e.target.value } : vol)))}
                style={{ padding: 6, borderRadius: 6, width: "100%" }}
              >
                <option value="">--Assign Location--</option>
                {eventLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>

            <button
              onClick={() => openModal(v)}
              style={{
                marginTop: 10,
                padding: "6px 12px",
                width: "100%",
                background: "#2e8b57",
                color: "#fff",
                borderRadius: 6,
                border: "none",
                cursor: "pointer"
              }}
            >
              View Details
            </button>
          </div>
        ))}
      </div>

      {/* Modal */}
      <Modal isOpen={modalOpen} onRequestClose={closeModal} ariaHideApp={false} style={{ content: { maxWidth: 600, margin: "auto", borderRadius: 12, padding: 20 } }}>
        {selectedVolunteer && (
          <div>
            <h3 style={{ color: "#2e8b57" }}>{selectedVolunteer.fullName}</h3>
            <p><strong>Email:</strong> {selectedVolunteer.email}</p>
            <p><strong>Phone:</strong> {selectedVolunteer.phone}</p>
            <p><strong>Age:</strong> {selectedVolunteer.age}</p>
            <p><strong>Selected Dates:</strong> {selectedVolunteer.availableDates?.join(", ")}</p>
            <p><strong>Preferred Location:</strong> {selectedVolunteer.preferredLocation}</p>
            <p><strong>Assigned Location:</strong> {selectedVolunteer.assignedLocation || "Not assigned"}</p>
            <div style={{ textAlign: "right", marginTop: 15 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", background: "#2e8b57", color: "#fff", borderRadius: 6, border: "none" }}>Close</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default VolunteerDashboard;
