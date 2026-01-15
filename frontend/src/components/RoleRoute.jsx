// components/RoleRoute.jsx - CORRECTED VERSION
import { Navigate } from "react-router-dom";

const RoleRoute = ({ children, allowedRoles }) => {
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("demoUser") || "null");
  
  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // Check if user's role is in allowedRoles
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  // If authorized, render the children
  return children;
};

export default RoleRoute;