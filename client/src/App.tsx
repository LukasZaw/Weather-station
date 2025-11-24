import { type JSX } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import UptimePage from "./pages/Uptime";
import HistoricalDataPage from "./pages/HistoricalData";

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/uptime" element={<UptimePage />} />
      <Route path="/historical" element={<HistoricalDataPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
