import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
      <Route path="/login" element={token ? <Navigate to="/" /> : <AuthPage key="login" />} />
      <Route path="/signup" element={token ? <Navigate to="/" /> : <AuthPage key="signup" isSignup />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
