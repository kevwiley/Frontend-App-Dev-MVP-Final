import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navigation({ watchlistCount }) {
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navigation">
      <NavLink to="/" end>Home</NavLink>

      <NavLink to="/explore">Explore</NavLink>

      <NavLink to="/genres">Genres</NavLink>

      <NavLink to="/actors">Actors</NavLink>

      <NavLink to="/following">Following</NavLink>

      <NavLink to="/watchlist">Watchlist ({watchlistCount})</NavLink>

      {isAuthenticated && hasRole("admin") && (
        <NavLink to="/admin">Admin</NavLink>
      )}

      <div className="navigation-auth">
        {isAuthenticated ? (
          <>
            <span className="nav-username">
              {user.username}
            </span>

            <button className="nav-auth-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="nav-auth-button">Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navigation;
