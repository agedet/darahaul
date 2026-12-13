import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import VerificationGate from "./components/VerificationGate";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";

const DriverIndex = () => {
  return (
    <Routes>
      <Route index element={<Navigate to="/driver/dashboard" replace />} />
      <Route
        element={
          <VerificationGate>
            <DashboardLayout />
          </VerificationGate>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
};

export default DriverIndex;
