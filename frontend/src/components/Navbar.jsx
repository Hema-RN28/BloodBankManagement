import { Link } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        Blood Bank Management
      </Link>

      <div className="navbar-links">
        <Link to="/">Inventory</Link>

        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}

        {user?.role === 'donor' && <Link to="/donor">My Donor Profile</Link>}
        {user?.role === 'needed' && <Link to="/requests">My Blood Requests</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin Dashboard</Link>}

        {user && (
          <>
            <span className="user-badge">
              {user.name} ({user.role})
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
