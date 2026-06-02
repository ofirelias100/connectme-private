import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function SearchGroups({ token }) {
  const [adminId, setAdminId] = useState('');
  const [privacy, setPrivacy] = useState('');
  const [minMembers, setMinMembers] = useState('');
  const [results, setResults] = useState([]);
  const [users, setUsers] = useState([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(d => setUsers(d.users || [])).catch(() => {});
  }, [token]);

  const handleSearch = async (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (adminId) params.append('adminId', adminId);
    if (privacy) params.append('privacy', privacy);
    if (minMembers) params.append('minMembers', minMembers);
    try {
      const res = await fetch(`/api/groups/search?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data.groups);
        setSearched(true);
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="search-page">
      <h2>Group Discovery Engine</h2>
      <form onSubmit={handleSearch} className="search-form">
        <div className="form-row">
          <label>Admin/Creator:
            <select value={adminId} onChange={e => setAdminId(e.target.value)}>
              <option value="">All Admins</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.displayName || u.username}</option>)}
            </select>
          </label>
          <label>Privacy:
            <select value={privacy} onChange={e => setPrivacy(e.target.value)}>
              <option value="">All</option>
              <option value="public">Public Only</option>
              <option value="private">Private Only</option>
            </select>
          </label>
          <label>Min Members:
            <input type="number" min="0" value={minMembers} onChange={e => setMinMembers(e.target.value)} placeholder="0" />
          </label>
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>
      {searched && (
        <div className="search-results">
          <h3>{results.length} group{results.length !== 1 ? 's' : ''} found</h3>
          {results.map(group => (
            <div key={group._id} className="group-card">
              <h3><Link to={`/groups/${group._id}`}>{group.title}</Link></h3>
              <p>{group.description}</p>
              <div className="group-meta">
                <span>{group.members?.length || 0} members</span>
                <span>{group.isPrivate ? '🔒 Private' : '🌐 Public'}</span>
                <span>Admin: {group.admin?.displayName || group.admin?.username}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchGroups;
