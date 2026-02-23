import { type JSX } from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import UptimePage from "./pages/Uptime";
import HistoricalDataPage from "./pages/HistoricalData";
import NotFoundPage from "./pages/NotFound";

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/uptime" element={<UptimePage />} />
      <Route path="/historical" element={<HistoricalDataPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
