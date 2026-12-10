import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI, BLOOD_GROUPS } from '../services/api';

export default function SignupPage({ onAuthSuccess }) {
  const [role, setRole] = useState('donor');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [age, setAge] = useState('22');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload =
        role === 'needed'
          ? { role: 'needed', name, email, password }
          : {
              role: 'donor',
              name,
              email,
              password,
              phone,
              bloodGroup,
              age: Number(age),
              city
            };

      const res = await authAPI.signup(payload);
      onAuthSuccess(res.token, res.user);
      navigate(res.user.role === 'needed' ? '/requests' : '/donor');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card form-card">
      <h2>Create Account</h2>
      <p className="muted" style={{ marginBottom: '1rem' }}>
        Register as a Blood Donor or a Needed (Patient/Recipient) user.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="signup-role">Account Type</label>
          <select
            id="signup-role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="donor">Donor (I want to donate blood)</option>
            <option value="needed">Needed (I need blood)</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="signup-name">Full Name</label>
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="signup-password">Password (min 6 characters)</label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        {role === 'donor' && (
          <>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="signup-phone">Phone</label>
                <input
                  id="signup-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="signup-bloodGroup">Blood Group</label>
                <select
                  id="signup-bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="signup-age">Age (18-65)</label>
                <input
                  id="signup-age"
                  type="number"
                  min="18"
                  max="65"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="signup-city">City</label>
                <input
                  id="signup-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: '1rem' }}>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}
