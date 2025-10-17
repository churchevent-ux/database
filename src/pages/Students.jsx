import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { FaEye, FaTimes } from "react-icons/fa";

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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
    return (
      <div style={{ textAlign: "center", padding: "40px", fontSize: "18px" }}>
        Loading students...
      </div>
    );
  if (error)
    return (
      <div style={{ textAlign: "center", padding: "40px", fontSize: "18px", color: "red" }}>
        {error}
      </div>
    );

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "#1f2937" }}>
        All Students
      </h2>

      {/* Table Container */}
      <div
        style={{
          maxHeight: "70vh",
          overflowX: "auto",
          overflowY: "auto",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
          <thead style={{ backgroundColor: "#f3f4f6", position: "sticky", top: 0, zIndex: 1 }}>
            <tr>
              <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>#</th>
              <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>Name</th>
              <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>Email</th>
              <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>Student ID</th>
              <th style={{ padding: "10px 12px", textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>Payment</th>
              <th style={{ padding: "10px 12px", textAlign: "center", borderBottom: "1px solid #e5e7eb" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr
                key={student.id}
                style={{
                  borderBottom: "1px solid #e5e7eb",
                  backgroundColor: "#fff",
                  transition: "background-color 0.2s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#fff")}
              >
                <td style={{ padding: "8px 10px", color: "#6b7280", fontSize: "14px" }}>{index + 1}</td>
                <td style={{ padding: "8px 10px", fontWeight: 500, fontSize: "14px" }}>{student.participantName || "—"}</td>
                <td style={{ padding: "8px 10px", color: "#4b5563", fontSize: "14px" }}>{student.email || "—"}</td>
                <td style={{ padding: "8px 10px", color: "#6b7280", fontSize: "14px" }}>{student.studentId || "—"}</td>
                <td
                  style={{
                    padding: "8px 10px",
                    fontWeight: 600,
                    color: student.payment ? "green" : "red",
                    fontSize: "14px",
                  }}
                >
                  {student.payment ? "Paid" : "Not Paid"}
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <FaEye style={{ cursor: "pointer", color: "#3b82f6" }} onClick={() => setSelectedStudent(student)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Student Details */}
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
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
              boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                backgroundColor: "#3b82f6",
                padding: "15px 20px",
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
                color: "#fff",
                fontSize: "20px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {selectedStudent.participantName}
              <FaTimes style={{ cursor: "pointer", fontSize: "18px" }} onClick={() => setSelectedStudent(null)} />
            </div>

            {/* Modal Content as Table */}
            <div style={{ padding: "20px", fontSize: "14px" }}>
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
        </div>
      )}
    </div>
  );
};

export default Students;
