import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand navbar-dark bg-dark px-3 flex-wrap">
      <Link className="navbar-brand" to="/">MeetRoom</Link>
      <div className="navbar-nav ms-auto align-items-center flex-wrap">
        {user ? (
          <>
            <Link className="nav-link" to="/resources">Rooms and Desks</Link>
            <Link className="nav-link" to="/my-bookings">My Bookings</Link>
            {user.role === "admin" && (
              <Link className="nav-link" to="/admin/bookings">All Bookings</Link>
            )}
            <span className="navbar-text mx-3">Hi, {user.name}</span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="nav-link" to="/login">Login</Link>
            <Link className="nav-link" to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
