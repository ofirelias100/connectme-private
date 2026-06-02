import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

function GroupList({ user, token }) {
  const [groups, setGroups] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');

  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch('/api/groups', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setGroups(data.groups); }
    } catch (err) { console.error(err); }
  }, [token]);

  useEffect(() => { fetchGroups(); }, [fetchGroups]);

  const createGroup = async (e) => {
    e.preventDefault();
    if (!title || !description) { setError('Title and description required'); return; }
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, description, isPrivate })
      });
      if (res.ok) {
        setShowCreate(false); setTitle(''); setDescription(''); setIsPrivate(false); setError('');
        fetchGroups();
      } else { const data = await res.json(); setError(data.error); }
    } catch (err) { setError('Network error'); }
  };

  const joinGroup = async (groupId) => {
    try {
      const res = await fetch(`/api/groups/${groupId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) { alert(data.message); fetchGroups(); }
      else alert(data.error);
    } catch (err) { alert('Network error'); }
  };

  return (
    <div className="groups-page">
      <div className="page-header">
        <h2>Groups</h2>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary">
          {showCreate ? 'Cancel' : 'Create Group'}
        </button>
      </div>
      {showCreate && (
        <form onSubmit={createGroup} className="create-form">
          {error && <div className="error-msg">{error}</div>}
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Group Title" required />
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" required />
          <label className="checkbox-label">
            <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} />
            Private Group
          </label>
          <button type="submit" className="btn-primary">Create</button>
        </form>
      )}
      <div className="groups-grid">
        {groups.map(group => (
          <div key={group._id} className="group-card">
            <h3><Link to={`/groups/${group._id}`}>{group.title}</Link></h3>
            <p>{group.description}</p>
            <div className="group-meta">
              <span>{group.members?.length || 0} members</span>
              <span>{group.isPrivate ? '🔒 Private' : '🌐 Public'}</span>
              <span>Admin: {group.admin?.displayName || group.admin?.username}</span>
            </div>
            {!group.members?.some(m => m._id === user._id) && (
              <button onClick={() => joinGroup(group._id)} className="btn-small btn-primary">
                {group.isPrivate ? 'Request to Join' : 'Join'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default GroupList;
