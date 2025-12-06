import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserStoreList from "./pages/UserStoreList";
import AdminDashboard from "./pages/AdminDashboard";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import ChangePassword from "./pages/ChangePassword";  // ADD THIS LINE
function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div>Loading...</div>;
  }

  const ProtectedRoute = ({ children, role }) => {
    if (!user) return <Navigate to="/" />;
    if (role && user.role !== role) return <Navigate to="/" />;
    return children;
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            user 
              ? user.role === "admin"
                ? <Navigate to="/admin/dashboard" />
                : user.role === "store_owner"
                  ? <Navigate to="/owner/dashboard" />
                  : <Navigate to="/stores" />
              : <Login />
          }
        />
        <Route path="/signup" element={<Signup />} />
        <Route path="/stores" element={<ProtectedRoute role="user"><UserStoreList /></ProtectedRoute>} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/owner/dashboard" element={<ProtectedRoute role="store_owner"><StoreOwnerDashboard /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;