import React, { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from "chart.js";
import { db } from "../firebase/firebase";
import { collection, getDocs } from "firebase/firestore";

// Register chart components
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    dailyAttendance: {},
    dailyPayments: {},
    dailyVolunteers: {},
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch students
        const studentsSnapshot = await getDocs(collection(db, "students"));
        const totalStudents = studentsSnapshot.size;

        // Fetch attendance
        const attendanceSnapshot = await getDocs(collection(db, "attendance"));
        const dailyAttendance = {};
        attendanceSnapshot.forEach((doc) => {
          const data = doc.data();
          const date = data.date || new Date().toISOString().split("T")[0];
          if (!dailyAttendance[date]) dailyAttendance[date] = { present: 0, absent: 0 };
          data.status === "present"
            ? dailyAttendance[date].present++
            : dailyAttendance[date].absent++;
        });

        // Fetch payments
        const paymentsSnapshot = await getDocs(collection(db, "payments"));
        const dailyPayments = {};
        paymentsSnapshot.forEach((doc) => {
          const data = doc.data();
          const date = data.date || new Date().toISOString().split("T")[0];
          dailyPayments[date] = (dailyPayments[date] || 0) + (data.amount || 0);
        });

        // Fetch volunteers
        const volunteersSnapshot = await getDocs(collection(db, "volunteers"));
        const dailyVolunteers = {};
        volunteersSnapshot.forEach((doc) => {
          const data = doc.data();
          const date = data.date || new Date().toISOString().split("T")[0];
          if (!dailyVolunteers[date]) dailyVolunteers[date] = 0;
          if (data.present) dailyVolunteers[date]++;
        });

        setStats({ totalStudents, dailyAttendance, dailyPayments, dailyVolunteers });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchData();
  }, []);

  // Get all dates
  const dates = Array.from(
    new Set([
      ...Object.keys(stats.dailyAttendance),
      ...Object.keys(stats.dailyPayments),
      ...Object.keys(stats.dailyVolunteers),
    ])
  ).sort();

  // Chart data
  const attendanceData = {
    labels: dates,
    datasets: [
      {
        label: "Present",
        data: dates.map((d) => stats.dailyAttendance[d]?.present || 0),
        backgroundColor: "#4caf50",
      },
      {
        label: "Absent",
        data: dates.map((d) => stats.dailyAttendance[d]?.absent || 0),
        backgroundColor: "#f44336",
      },
    ],
  };

  const paymentData = {
    labels: dates,
    datasets: [
      {
        label: "Payments Received",
        data: dates.map((d) => stats.dailyPayments[d] || 0),
        borderColor: "#2196f3",
        backgroundColor: "rgba(33, 150, 243, 0.2)",
        fill: true,
      },
    ],
  };

  const volunteersData = {
    labels: dates,
    datasets: [
      {
        label: "Volunteers Present",
        data: dates.map((d) => stats.dailyVolunteers[d] || 0),
        borderColor: "#ff9800",
        backgroundColor: "rgba(255, 152, 0, 0.2)",
        fill: true,
      },
    ],
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div style={{ padding: "20px" }}>
      <h2>Dashboard</h2>

      {/* Top cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
        <StatCard title="Total Students" value={stats.totalStudents} />
        <StatCard
          title="Total Payments Received"
          value={`$${Object.values(stats.dailyPayments).reduce((a, b) => a + b, 0)}`}
        />
        <StatCard
          title="Today's Present"
          value={stats.dailyAttendance[today]?.present || 0}
        />
        <StatCard
          title="Today's Absent"
          value={stats.dailyAttendance[today]?.absent || 0}
        />
        <StatCard
          title="Volunteers Today"
          value={stats.dailyVolunteers[today] || 0}
        />
      </div>

      {/* Charts */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginTop: "30px" }}>
        <ChartCard title="Daily Attendance">
          <Bar data={attendanceData} options={{ responsive: true }} />
        </ChartCard>
        <ChartCard title="Payments Over Time">
          <Line data={paymentData} options={{ responsive: true }} />
        </ChartCard>
        <ChartCard title="Volunteers Over Time">
          <Line data={volunteersData} options={{ responsive: true }} />
        </ChartCard>
      </div>
    </div>
  );
};

// Card for top stats
const StatCard = ({ title, value }) => (
  <div
    style={{
      flex: "1 1 200px",
      background: "#fff",
      padding: "20px",
      borderRadius: "10px",
      boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
      textAlign: "center",
      fontWeight: "bold",
    }}
  >
    <div>{title}</div>
    <div style={{ fontSize: "24px", marginTop: "10px" }}>{value}</div>
  </div>
);

// Wrapper for chart cards
const ChartCard = ({ title, children }) => (
  <div
    style={{
      flex: "1 1 400px",
      background: "#fff",
      padding: "20px",
      borderRadius: "10px",
      boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    }}
  >
    <h3>{title}</h3>
    {children}
  </div>
);

export default Dashboard;
