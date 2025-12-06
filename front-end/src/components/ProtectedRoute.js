import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p>Loading...</p>; // wait while auth is checked

  if (!user) return <Navigate to="/login" />; // not logged in

  if (role && user.role !== role) return <Navigate to="/" />; // role mismatch

  return children;
};

export default ProtectedRoute;
