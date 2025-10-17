import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import { collection, getDocs, setDoc, doc, query, where } from "firebase/firestore";

const Attendance = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [students, setStudents] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");

  // Fetch all students once
  useEffect(() => {
    const fetchStudents = async () => {
      const snapshot = await getDocs(collection(db, "students"));
      const allStudents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStudents(allStudents);
    };
    fetchStudents();
  }, []);

  // Fetch attendance for the selected date
  useEffect(() => {
    const fetchAttendance = async () => {
      if (students.length === 0) return;

      const snapshot = await getDocs(
        query(collection(db, "attendance"), where("date", "==", selectedDate))
      );

      const attendanceMap = {};
      snapshot.forEach(doc => {
        const data = doc.data();
        attendanceMap[data.studentId] = data.status;
      });

      // Combine students with attendance status (default to absent)
      const combined = students.map(s => ({
        ...s,
        status: attendanceMap[s.id] || "absent",
      }));

      setAttendanceList(combined);
    };

    fetchAttendance();
  }, [students, selectedDate]);

  // Toggle attendance for a student
  const toggleAttendance = async (studentId, currentStatus) => {
    const newStatus = currentStatus === "present" ? "absent" : "present";

    // Update Firestore
    await setDoc(doc(db, "attendance", `${studentId}_${selectedDate}`), {
      studentId,
      date: selectedDate,
      status: newStatus,
    });

    // Update locally
    setAttendanceList(prev =>
      prev.map(s => (s.id === studentId ? { ...s, status: newStatus } : s))
    );
  };

  // Apply filter
  const filteredList = attendanceList.filter(s =>
    statusFilter === "all" ? true : s.status === statusFilter
  );

  return (
    <div style={{ padding: 20, fontFamily: "Segoe UI, sans-serif" }}>
      <h2>Attendance</h2>

      {/* Controls */}
      <div style={{ display: "flex", gap: 20, marginBottom: 20, flexWrap: "wrap" }}>
        <label>
          Select Date:{" "}
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{ padding: 5, fontSize: 16 }}
          />
        </label>

        <label>
          Status Filter:{" "}
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
          </select>
        </label>
      </div>

      {/* Attendance Table */}
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#f0f0f0" }}>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Student Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.map((s, idx) => (
              <tr
                key={s.id}
                style={{
                  backgroundColor: s.status === "present" ? "#d4edda" : "#f8d7da",
                  transition: "0.2s",
                }}
              >
                <td style={tdStyle}>{idx + 1}</td>
                <td style={tdStyle}>{s.name}</td>
                <td style={tdStyle}>{s.email}</td>
                <td style={{ ...tdStyle, fontWeight: "bold" }}>
                  {s.status.toUpperCase()}
                </td>
                <td style={tdStyle}>
                  <button
                    onClick={() => toggleAttendance(s.id, s.status)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 6,
                      border: "none",
                      cursor: "pointer",
                      backgroundColor: s.status === "present" ? "#dc3545" : "#28a745",
                      color: "#fff",
                    }}
                  >
                    Mark {s.status === "present" ? "Absent" : "Present"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const thStyle = {
  padding: "10px",
  textAlign: "left",
  borderBottom: "1px solid #ddd",
};

const tdStyle = {
  padding: "10px",
  borderBottom: "1px solid #eee",
};

export default Attendance;
