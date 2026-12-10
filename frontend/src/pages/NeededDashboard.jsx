import { useEffect, useState } from 'react';
import { BLOOD_GROUPS, requestAPI } from '../services/api';

const INITIAL_FORM = {
  patientName: '',
  bloodGroup: 'O+',
  unitsRequired: 1,
  hospital: '',
  city: '',
  phone: '',
  urgency: 'Normal'
};

export default function NeededDashboard() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadRequests = async () => {
    try {
      const res = await requestAPI.getAll();
      setRequests(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const payload = {
      ...form,
      unitsRequired: Number(form.unitsRequired)
    };

    try {
      if (editingId) {
        await requestAPI.update(editingId, payload);
        setMessage('Blood request updated successfully.');
      } else {
        await requestAPI.create(payload);
        setMessage('Blood request created successfully.');
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (reqItem) => {
    setEditingId(reqItem.id);
    setForm({
      patientName: reqItem.patientName,
      bloodGroup: reqItem.bloodGroup,
      unitsRequired: reqItem.unitsRequired,
      hospital: reqItem.hospital,
      city: reqItem.city,
      phone: reqItem.phone,
      urgency: reqItem.urgency
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await requestAPI.remove(id);
      setMessage('Blood request deleted.');
      await loadRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="card">
        <h2>{editingId ? 'Edit Blood Request' : 'Request Blood'}</h2>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="req-patient">Patient Name</label>
              <input
                id="req-patient"
                type="text"
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="req-blood">Blood Group</label>
              <select
                id="req-blood"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="req-units">Units Required</label>
              <input
                id="req-units"
                type="number"
                min="1"
                max="20"
                value={form.unitsRequired}
                onChange={(e) => setForm({ ...form, unitsRequired: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="req-urgency">Urgency</label>
              <select
                id="req-urgency"
                value={form.urgency}
                onChange={(e) => setForm({ ...form, urgency: e.target.value })}
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="req-hospital">Hospital</label>
              <input
                id="req-hospital"
                type="text"
                value={form.hospital}
                onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="req-city">City</label>
              <input
                id="req-city"
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="req-phone">Contact Phone</label>
              <input
                id="req-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Submit Request'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>My Blood Requests</h3>
        {loading && <p className="muted">Loading requests...</p>}
        {!loading && requests.length === 0 && (
          <p className="muted">You have not submitted any blood requests yet.</p>
        )}

        {!loading && requests.length > 0 && (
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
                {requests.map((item) => (
                  <tr key={item.id}>
                    <td>{item.patientName}</td>
                    <td><span className="blood-group-badge">{item.bloodGroup}</span></td>
                    <td>{item.unitsRequired}</td>
                    <td>{item.hospital}, {item.city}</td>
                    <td>{item.urgency}</td>
                    <td>{item.status}</td>
                    <td>
                      <div className="actions-row">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEdit(item)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item.id)}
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
        )}
      </div>
    </div>
  );
}
