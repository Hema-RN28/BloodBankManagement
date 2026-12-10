import { useEffect, useState } from 'react';
import { BLOOD_GROUPS, donorAPI, inventoryAPI, requestAPI } from '../services/api';

const EMPTY_DONOR = {
  name: '',
  email: '',
  phone: '',
  bloodGroup: 'A+',
  age: 25,
  city: ''
};

export default function AdminDashboard() {
  const [tab, setTab] = useState('inventory');
  const [inventory, setInventory] = useState([]);
  const [donors, setDonors] = useState([]);
  const [requests, setRequests] = useState([]);

  const [invForm, setInvForm] = useState({ bloodGroup: 'A+', unitsAvailable: 5 });
  const [editingInvId, setEditingInvId] = useState(null);

  const [donorForm, setDonorForm] = useState(EMPTY_DONOR);
  const [editingDonorId, setEditingDonorId] = useState(null);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setError('');
    setLoading(true);
    try {
      const [invRes, donorRes, reqRes] = await Promise.all([
        inventoryAPI.getAll(),
        donorAPI.getAll(),
        requestAPI.getAll()
      ]);
      setInventory(invRes.data || []);
      setDonors(donorRes.data || []);
      setRequests(reqRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Inventory CRUD
  const handleInvSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        bloodGroup: invForm.bloodGroup,
        unitsAvailable: Number(invForm.unitsAvailable)
      };
      if (editingInvId) {
        await inventoryAPI.update(editingInvId, payload);
        setMessage('Inventory updated successfully.');
      } else {
        await inventoryAPI.create(payload);
        setMessage('Inventory added successfully.');
      }
      setEditingInvId(null);
      setInvForm({ bloodGroup: 'A+', unitsAvailable: 5 });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInvDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await inventoryAPI.remove(id);
      setMessage('Inventory record deleted.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  // Donor CRUD
  const handleDonorSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = { ...donorForm, age: Number(donorForm.age) };
      if (editingDonorId) {
        await donorAPI.updateById(editingDonorId, payload);
        setMessage('Donor updated successfully.');
      } else {
        await donorAPI.create(payload);
        setMessage('Donor created successfully.');
      }
      setEditingDonorId(null);
      setDonorForm(EMPTY_DONOR);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDonorDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await donorAPI.remove(id);
      setMessage('Donor deleted.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  // Blood Request Status Update & Delete
  const handleRequestStatus = async (id, status) => {
    setError('');
    setMessage('');
    try {
      await requestAPI.update(id, { status });
      setMessage(`Request marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await requestAPI.remove(id);
      setMessage('Blood request deleted.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1rem' }}>Admin Dashboard</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      {loading && <p className="muted">Loading administration data...</p>}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'inventory' ? 'active' : ''}`}
          onClick={() => setTab('inventory')}
        >
          Blood Inventory ({inventory.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'donors' ? 'active' : ''}`}
          onClick={() => setTab('donors')}
        >
          Donors ({donors.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'requests' ? 'active' : ''}`}
          onClick={() => setTab('requests')}
        >
          Blood Requests ({requests.length})
        </button>
      </div>

      {tab === 'inventory' && (
        <div className="card">
          <h3>{editingInvId ? 'Update Blood Stock' : 'Add Blood Stock'}</h3>
          <form onSubmit={handleInvSubmit} className="form-grid" style={{ alignItems: 'end', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="inv-group">Blood Group</label>
              <select
                id="inv-group"
                value={invForm.bloodGroup}
                onChange={(e) => setInvForm({ ...invForm, bloodGroup: e.target.value })}
                disabled={Boolean(editingInvId)}
              >
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="inv-units">Units Available</label>
              <input
                id="inv-units"
                type="number"
                min="0"
                value={invForm.unitsAvailable}
                onChange={(e) => setInvForm({ ...invForm, unitsAvailable: e.target.value })}
                required
              />
            </div>

            <div className="actions-row">
              <button type="submit" className="btn btn-primary">
                {editingInvId ? 'Update Stock' : 'Add Stock'}
              </button>
              {editingInvId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingInvId(null);
                    setInvForm({ bloodGroup: 'A+', unitsAvailable: 5 });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td><span className="blood-group-badge">{item.bloodGroup}</span></td>
                    <td>{item.unitsAvailable}</td>
                    <td>{item.availabilityStatus}</td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditingInvId(item.id);
                            setInvForm({ bloodGroup: item.bloodGroup, unitsAvailable: item.unitsAvailable });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleInvDelete(item.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'donors' && (
        <div className="card">
          <h3>{editingDonorId ? 'Edit Donor' : 'Add Walk-in Donor'}</h3>
          <form onSubmit={handleDonorSubmit} style={{ marginBottom: '1.25rem' }}>
            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={donorForm.name}
                  onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={donorForm.email}
                  onChange={(e) => setDonorForm({ ...donorForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  value={donorForm.phone}
                  onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select
                  value={donorForm.bloodGroup}
                  onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  min="18"
                  max="65"
                  value={donorForm.age}
                  onChange={(e) => setDonorForm({ ...donorForm, age: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={donorForm.city}
                  onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="actions-row">
              <button type="submit" className="btn btn-primary">
                {editingDonorId ? 'Save Donor' : 'Add Donor'}
              </button>
              {editingDonorId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingDonorId(null);
                    setDonorForm(EMPTY_DONOR);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Blood Group</th>
                  <th>Age</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d) => (
                  <tr key={d.id}>
                    <td>{d.name}<br /><span className="muted">{d.email}</span></td>
                    <td><span className="blood-group-badge">{d.bloodGroup}</span></td>
                    <td>{d.age}</td>
                    <td>{d.phone}</td>
                    <td>{d.city}</td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setEditingDonorId(d.id);
                            setDonorForm({
                              name: d.name,
                              email: d.email,
                              phone: d.phone,
                              bloodGroup: d.bloodGroup,
                              age: d.age,
                              city: d.city
                            });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDonorDelete(d.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'requests' && (
        <div className="card">
          <h3>Manage Blood Requests</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Hospital & City</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>{r.patientName}<br /><span className="muted">{r.phone}</span></td>
                    <td><span className="blood-group-badge">{r.bloodGroup}</span></td>
                    <td>{r.unitsRequired}</td>
                    <td>{r.hospital}, {r.city}</td>
                    <td>{r.urgency}</td>
                    <td>
                      <select
                        aria-label={`Status for ${r.patientName}`}
                        value={r.status}
                        onChange={(e) => handleRequestStatus(r.id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Fulfilled">Fulfilled</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRequestDelete(r.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
