import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inventoryAPI } from '../services/api';

function getStatusClass(status) {
  if (status === 'Available') return 'status-badge status-available';
  if (status === 'Low Stock') return 'status-badge status-low';
  return 'status-badge status-out';
}

export default function HomePage({ user }) {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    inventoryAPI
      .getAll()
      .then((res) => {
        if (active) setInventory(res.data || []);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Blood Bank Management System</h1>
        <p className="muted">
          Check real-time blood availability, register as a life-saving donor, or submit a blood request.
        </p>

        {!user && (
          <div className="actions-row" style={{ marginTop: '1rem' }}>
            <Link to="/signup" className="btn btn-primary">
              Register (Donor / Needed)
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Available Blood Stock</h2>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <p className="muted">Loading blood inventory...</p>}

        {!loading && !error && inventory.length === 0 && (
          <p className="muted">No blood inventory records added yet.</p>
        )}

        {!loading && inventory.length > 0 && (
          <div className="grid">
            {inventory.map((item) => (
              <div key={item.id} className="stat-card">
                <div className="actions-row" style={{ justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                  <span className="blood-group-badge">{item.bloodGroup}</span>
                  <span className={getStatusClass(item.availabilityStatus)}>
                    {item.availabilityStatus}
                  </span>
                </div>
                <p>
                  <strong>{item.unitsAvailable}</strong> unit(s) available
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
