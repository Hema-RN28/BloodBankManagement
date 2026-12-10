import { useEffect, useState } from 'react';
import { BLOOD_GROUPS, donorAPI } from '../services/api';

export default function DonorDashboard() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: 'O+',
    age: 20,
    city: '',
    isAvailable: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    donorAPI
      .getMyProfile()
      .then((res) => {
        const d = res.data;
        setForm({
          name: d.name || '',
          email: d.email || '',
          phone: d.phone || '',
          bloodGroup: d.bloodGroup || 'O+',
          age: d.age || 18,
          city: d.city || '',
          isAvailable: Boolean(d.isAvailable)
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);

    try {
      await donorAPI.updateMyProfile({
        name: form.name,
        phone: form.phone,
        bloodGroup: form.bloodGroup,
        age: Number(form.age),
        city: form.city,
        isAvailable: form.isAvailable
      });
      setMessage('Donor profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading your donor profile...</p>;

  return (
    <div className="card">
      <h2>My Donor Profile</h2>
      <p className="muted" style={{ marginBottom: '1rem' }}>
        View and update your personal blood donor details.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="donor-name">Full Name</label>
            <input
              id="donor-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="donor-email">Email</label>
            <input id="donor-email" type="email" value={form.email} disabled />
          </div>

          <div className="form-group">
            <label htmlFor="donor-phone">Phone</label>
            <input
              id="donor-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="donor-bloodGroup">Blood Group</label>
            <select
              id="donor-bloodGroup"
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
            <label htmlFor="donor-age">Age (18-65)</label>
            <input
              id="donor-age"
              type="number"
              min="18"
              max="65"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="donor-city">City</label>
            <input
              id="donor-city"
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              style={{ width: 'auto', marginRight: '0.5rem' }}
            />
            Available to donate blood
          </label>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
}
