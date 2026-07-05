import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import { Toaster } from "sonner";

import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Patients from "@/pages/Patients";
import PatientDetail from "@/pages/PatientDetail";
import Appointments from "@/pages/Appointments";
import Consultation from "@/pages/Consultation";
import Billing from "@/pages/Billing";
import Settings from "@/pages/Settings";
import AuditLogs from "@/pages/AuditLogs";
import ComingSoon from "@/pages/ComingSoon";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="patients" element={<Patients />} />
            <Route path="patients/:pid" element={<PatientDetail />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="consultations/new" element={<Consultation />} />
            <Route path="consultations" element={<Consultation />} />
            <Route path="billing" element={<Billing />} />
            <Route path="settings" element={<Settings />} />
            <Route path="audit" element={<AuditLogs />} />
            <Route path="pharmacy" element={<ComingSoon title="Pharmacy & Inventory" description="Drug master, stock, batches and dispensing." />} />
            <Route path="laboratory" element={<ComingSoon title="Laboratory (LIS)" description="Test catalog, sample collection & results." />} />
            <Route path="radiology" element={<ComingSoon title="Radiology (RIS)" description="Imaging orders and PACS integration." />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
