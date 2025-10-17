import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { FaEye, FaTimes } from "react-icons/fa";

const Teen = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null); // modal

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "users"));
        const usersData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setStudents(usersData);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Failed to load students");
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading)
    return <div style={{ textAlign: "center", padding: "40px" }}>Loading students...</div>;
  if (error)
    return <div style={{ textAlign: "center", padding: "40px", color: "red" }}>{error}</div>;

  const teens = students.filter((s) => s.age && s.age >= 13);

  const filteredTeens = teens.filter(
    (s) =>
      s.participantName?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2 style={{ fontSize: "22px", fontWeight: "bold", marginBottom: "20px" }}>Teen Students (13+)</h2>

      <input
        type="text"
        placeholder="Search by name, email or ID"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: "10px",
          marginBottom: "20px",
          width: "100%",
          maxWidth: "400px",
          border: "1px solid #ccc",
          borderRadius: "5px",
          fontSize: "14px",
        }}
      />

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "600px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <thead style={{ backgroundColor: "#f3f4f6" }}>
            <tr>
              <th style={{ padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" }}>#</th>
              <th style={{ padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" }}>Name</th>
              <th style={{ padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" }}>Email</th>
              <th style={{ padding: "10px", textAlign: "left", borderBottom: "1px solid #ddd" }}>Student ID</th>
              <th style={{ padding: "10px", textAlign: "center", borderBottom: "1px solid #ddd" }}>Payment</th>
              <th style={{ padding: "10px", textAlign: "center", borderBottom: "1px solid #ddd" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTeens.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: "15px", textAlign: "center" }}>
                  No students found.
                </td>
              </tr>
            ) : (
              filteredTeens.map((student, index) => (
                <tr
                  key={student.id}
                  style={{
                    backgroundColor: "#fff",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#fff")}
                >
                  <td style={{ padding: "10px" }}>{index + 1}</td>
                  <td style={{ padding: "10px", fontWeight: "500" }}>{student.participantName || "—"}</td>
                  <td style={{ padding: "10px", color: "#4b5563" }}>{student.email || "—"}</td>
                  <td style={{ padding: "10px", color: "#6b7280" }}>{student.studentId || "—"}</td>
                  <td
                    style={{
                      padding: "10px",
                      textAlign: "center",
                      color: student.payment ? "green" : "red",
                      fontWeight: "bold",
                    }}
                  >
                    {student.payment ? "Paid" : "Not Paid"}
                  </td>
                  <td style={{ textAlign: "center", padding: "10px" }}>
                    <FaEye
                      style={{ cursor: "pointer", color: "#3b82f6" }}
                      onClick={() => setSelectedStudent(student)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedStudent && (
        <div
          style={{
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
            padding: "10px",
          }}
          onClick={() => setSelectedStudent(null)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "12px",
              width: "100%",
              maxWidth: "500px",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
              boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
              padding: "20px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ margin: 0 }}>{selectedStudent.participantName}</h3>
              <FaTimes
                style={{ cursor: "pointer", color: "#333" }}
                onClick={() => setSelectedStudent(null)}
              />
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Email:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.email || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Student ID:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.studentId || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Age:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.age || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Category:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.category || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Father Name:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.fatherName || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Mother Name:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.motherName || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Father Contact:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.contactFatherMobile || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Mother Contact:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.contactMotherMobile || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Medical Conditions:</td>
                  <td style={{ padding: "8px" }}>
                    {selectedStudent.medicalConditions?.length > 0
                      ? selectedStudent.medicalConditions.join(", ")
                      : "—"}
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Residence:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.residence || "—"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Parent Agreement:</td>
                  <td style={{ padding: "8px" }}>{selectedStudent.parentAgreement ? "Yes" : "No"}</td>
                </tr>
                <tr>
                  <td style={{ padding: "8px", fontWeight: "bold" }}>Payment Status:</td>
                  <td style={{ padding: "8px", color: selectedStudent.payment ? "green" : "red" }}>
                    {selectedStudent.payment
                      ? `Paid AED ${selectedStudent.payment.amount} via ${selectedStudent.payment.method} on ${new Date(
                          selectedStudent.payment.paidAt.seconds * 1000
                        ).toLocaleString()}`
                      : "Not Paid"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teen;
