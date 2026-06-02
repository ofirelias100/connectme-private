import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';

function UserList({ user, token }) {
  const [users, setUsers] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setUsers(data.users); }
    } catch (err) { console.error(err); }
  }, [token]);

  const fetchMe = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setFriendRequests(data.user.friendRequests || []); }
    } catch (err) { console.error(err); }
  }, [token]);

  useEffect(() => { fetchUsers(); fetchMe(); }, [fetchUsers, fetchMe]);

  const acceptRequest = async (requesterId) => {
    try {
      const res = await fetch('/api/users/friend-accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ requesterId })
      });
      if (res.ok) { fetchMe(); fetchUsers(); }
    } catch (err) { console.error(err); }
  };

  const rejectRequest = async (requesterId) => {
    try {
      const res = await fetch('/api/users/friend-reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ requesterId })
      });
      if (res.ok) fetchMe();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="user-list-page">
      {friendRequests.length > 0 && (
        <div className="friend-requests">
          <h3>Friend Requests</h3>
          {friendRequests.map(reqId => {
            const requester = users.find(u => u._id === reqId);
            return requester ? (
              <div key={reqId} className="request-card">
                <span>{requester.displayName || requester.username}</span>
                <button onClick={() => acceptRequest(reqId)} className="btn-small btn-primary">Accept</button>
                <button onClick={() => rejectRequest(reqId)} className="btn-small btn-danger">Reject</button>
              </div>
            ) : null;
          })}
        </div>
      )}
      <h2>All Users</h2>
      <div className="users-grid">
        {users.filter(u => u._id !== user._id).map(u => (
          <div key={u._id} className="user-card">
            <div className="avatar">{(u.displayName || u.username)[0].toUpperCase()}</div>
            <Link to={`/profile/${u._id}`}>{u.displayName || u.username}</Link>
            <p className="username">@{u.username}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default UserList;
