/**
 * Route guards used in App.tsx to protect pages based on login state.
 * "Logged in" simply means the encoded `traineeId` cookie exists (set on login).
 */
import { Navigate, Outlet } from "react-router-dom";
import { getEncodedCookie } from "@/utils/reusable";

// True if the trainee is logged in (traineeId cookie present). No server check here.
const isAuthenticated = () => {
  const traineeId = getEncodedCookie("traineeId");
  return Boolean(traineeId);
};

/** Wraps logged-in pages: renders child routes, or redirects to /login. */
export const PrivateRoute = () => {
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
};

/** Wraps logged-out pages (welcome/login/register): redirects to /dashboard if already logged in. */
export const PublicRoute = () => {
  return isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Outlet />;
};
