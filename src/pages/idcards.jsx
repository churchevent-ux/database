import React, { useEffect, useState, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { QRCodeCanvas } from "qrcode.react";
import Logo from "../images/church logo2.png";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const AllIDCards = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all"); // all / kids / teen
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const cardRefs = useRef({});

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const snapshot = await getDocs(collection(db, "users"));
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setStudents(data);
      } catch (err) {
        console.error(err);
        setError("Failed to load students");
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const filteredStudents = students
    .filter((s) => {
      if (category === "kids") return s.age && s.age < 12;
      if (category === "teen") return s.age && s.age >= 13;
      return true;
    })
    .filter(
      (s) =>
        s.participantName?.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(search.toLowerCase())
    );

  const toggleSelect = (id) => {
    if (!selectMode) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const downloadPDF = async () => {
    if (!selectedIds.length) return alert("Select at least one ID card.");
    const pdf = new jsPDF({ unit: "px", format: "a4" });
    const margin = 20;
    const pageWidth = pdf.internal.pageSize.getWidth();
    let y = margin;

    for (let id of selectedIds) {
      const node = cardRefs.current[id];
      if (!node) continue;
      const canvas = await html2canvas(node);
      const imgData = canvas.toDataURL("image/png");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pageWidth - margin * 2;
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      if (y + pdfHeight > pdf.internal.pageSize.getHeight() - margin) {
        pdf.addPage();
        y = margin;
      }

      pdf.addImage(imgData, "PNG", margin, y, pdfWidth, pdfHeight);
      y += pdfHeight + 20;
    }

    pdf.save("ID_Cards.pdf");
  };

  if (loading) return <div style={styles.center}>Loading ID Cards...</div>;
  if (error) return <div style={{ ...styles.center, color: "red" }}>{error}</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ textAlign: "center", marginBottom: 20 }}>All ID Cards</h2>

      {/* Category Buttons */}
      <div style={styles.buttonContainer}>
        <button
          onClick={() => { setCategory("kids"); setSelectedIds([]); }}
          style={{ ...styles.button, backgroundColor: category === "kids" ? "#3b82f6" : "#ccc" }}
        >
          Kids
        </button>
        <button
          onClick={() => { setCategory("teen"); setSelectedIds([]); }}
          style={{ ...styles.button, backgroundColor: category === "teen" ? "#3b82f6" : "#ccc" }}
        >
          Teen
        </button>
        <button
          onClick={() => { setSelectMode(!selectMode); if (!selectMode) setSelectedIds([]); }}
          style={{ ...styles.button, backgroundColor: selectMode ? "#16a34a" : "#3b82f6" }}
        >
          {selectMode ? "Exit Select Mode" : "Select"}
        </button>
      </div>

      {/* Search */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Search by name, email or ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Download PDF Button */}
      {selectMode && selectedIds.length > 0 && (
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <button onClick={downloadPDF} style={styles.button}>
            Download Selected as PDF
          </button>
        </div>
      )}

      <div style={styles.cardsContainer}>
        {filteredStudents.map((student) => {
          const userId = student.studentId || "TEMP-ID";
          const categoryColor =
            student.category === "Junior"
              ? "#ff4d4d"
              : student.category === "Senior"
              ? "darkblue"
              : "#6c3483";
          const hasMedicalIssue =
            student.medicalConditions?.some((c) => c && c.toUpperCase() !== "N/A");
          const isSelected = selectMode && selectedIds.includes(student.id);

          return (
            <div
              key={student.id}
              ref={(el) => (cardRefs.current[student.id] = el)}
              onClick={() => toggleSelect(student.id)}
              style={{
                ...styles.card,
                border: `2px solid ${categoryColor}`,
                backgroundColor: isSelected ? "#d4f5d4" : "#fff", // only show highlight during select mode
                cursor: selectMode ? "pointer" : "default",
              }}
            >
              {selectMode && (
                <input
                  type="checkbox"
                  checked={isSelected}
                  readOnly
                  style={{ marginBottom: 10 }}
                />
              )}

              <div style={styles.logoSection}>
                <img src={Logo} alt="Logo" style={styles.logo} />
                <h3 style={styles.organization}>Malayalee Catholic Community</h3>
                <p style={styles.subText}>St. Mary’s Church, Dubai</p>
                <p style={styles.subTextSmall}>P.O. BOX: 51200, Dubai, U.A.E</p>
              </div>

              <h2 style={{ ...styles.participantName, fontStyle: hasMedicalIssue ? "italic" : "normal" }}>
                {student.participantName || "Participant Name"}
              </h2>

              <p style={styles.idText}>ID: {userId}</p>
              <div style={styles.qrCode}>
                <QRCodeCanvas value={userId} size={120} fgColor={categoryColor} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  center: { textAlign: "center", padding: 40 },
  buttonContainer: { textAlign: "center", marginBottom: 20, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" },
  button: { padding: "10px 20px", cursor: "pointer", borderRadius: 6, border: "none", color: "#fff", fontWeight: "bold" },
  searchInput: { padding: 8, width: "100%", maxWidth: 400, borderRadius: 6, border: "1px solid #ccc" },
  cardsContainer: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 },
  card: { width: 300, padding: 20, borderRadius: 12, textAlign: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" },
  logoSection: { marginBottom: 12 },
  logo: { maxWidth: 120, marginBottom: 6 },
  organization: { margin: "4px 0", fontSize: 14, color: "#2c3e50" },
  subText: { margin: "2px 0", fontSize: 12, color: "#555" },
  subTextSmall: { margin: "2px 0", fontSize: 11, color: "#777" },
  participantName: { margin: 5, color: "#6c3483" },
  idText: { margin: 5, fontWeight: "bold" },
  qrCode: { marginTop: 15 },
};

export default AllIDCards;
