import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function NavBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleBrowse = (e) => {
    if (pathname === "/") {
      // Already on Browse: scroll to the events list
      e.preventDefault();
      document
        .getElementById("get-started")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="UniVent home">
        <span className="brand-mark" aria-hidden="true">
          U
        </span>
        UniVent
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <NavLink to="/" end onClick={handleBrowse}>
          Browse
        </NavLink>
        <NavLink to="/clubs">Clubs</NavLink>
        <NavLink to="/saved">Saved</NavLink>
        <NavLink to="/create">Create</NavLink>
        {user ? (
          <>
            <span className="nav-user">{user.name}</span>
            <button type="button" className="nav-action" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <Link className="nav-action" to="/auth">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}

export default NavBar;
