import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function Register({ onAuth }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username || !password) { setError('Username and password required'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password, displayName: displayName || username })
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      onAuth(data.user, data.token);
    } catch { setError('Network error'); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Join ConnectMe</h2>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username" value={username}
            onChange={e => setUsername(e.target.value)} required minLength={3} />
          <input type="text" placeholder="Display Name (optional)" value={displayName}
            onChange={e => setDisplayName(e.target.value)} />
          <input type="password" placeholder="Password (min 6 chars)" value={password}
            onChange={e => setPassword(e.target.value)} required minLength={6} />
          <button type="submit" className="btn-primary">Register</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Register;
