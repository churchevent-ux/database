import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import AdminRegister from "./pages/adminregister";
import SidebarLayout from "./pages/SidebarLayout";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Registered from "./pages/Registered";
import Payments from "./pages/Payments";
import Attendance from "./pages/Attendance";
import Notification from "./pages/Notification";
import Kids from "./pages/Kids";
import Teen from "./pages/Teen";
import Settings from "./pages/Settings";
import BreakPage from "./pages/BreakPage";
import Volunteers from "./pages/Volunteers";
import AllIDCards from "./pages/idcards";
import VolunteerCounterSelection from './pages/volunteercounterselection'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/adminRegister" element={<AdminRegister />} />

        {/* Dashboard with sidebar */}
        <Route path="/dashboard" element={<SidebarLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="registered" element={<Registered />} />
          <Route path="payments" element={<Payments />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="notification" element={<Notification />} />
          <Route path="kids" element={<Kids />} />
          <Route path="teen" element={<Teen />} />
          <Route path="settings" element={<Settings />} />
          <Route path="break" element={<BreakPage />} />
          <Route path="volunteers" element={<Volunteers />} />
          <Route path="idcards" element={<AllIDCards />} />
          <Route path="volunteerselection" element={<VolunteerCounterSelection />} />

        </Route>
      </Routes>
    </Router>
  );
}

export default App;
