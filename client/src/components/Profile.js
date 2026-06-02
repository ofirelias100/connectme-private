import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';

function Profile({ currentUser, token, onUpdate }) {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');

  const isOwn = currentUser._id === id;
  // currentUser.friends is always string IDs (toPublicJSON normalizes them)
  const isFriend = currentUser.friends?.includes(id);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setDisplayName(data.user.displayName || '');
        setBio(data.user.bio || '');
      }
    } catch (err) { console.error('fetchProfile error:', err); }
  }, [id, token]);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`/api/posts/user/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts);
      }
    } catch (err) { console.error('fetchPosts error:', err); }
  }, [id, token]);

  useEffect(() => {
    fetchProfile();
    fetchPosts();
  }, [fetchProfile, fetchPosts]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ displayName, bio })
      });
      if (res.ok) {
        setEditing(false);
        fetchProfile();
        onUpdate();
      } else {
        const data = await res.json();
        setError(data.error);
      }
    } catch (err) { setError('Network error'); }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) window.location.reload();
    } catch (err) { setError('Network error'); }
  };

  const sendFriendRequest = async () => {
    try {
      const res = await fetch('/api/users/friend-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ targetUserId: id })
      });
      const data = await res.json();
      if (res.ok) alert(data.message);
      else setError(data.error);
    } catch (err) { setError('Network error'); }
  };

  if (!profile) return <div className="loading">Loading profile...</div>;

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="avatar-large">{(profile.displayName || profile.username)[0].toUpperCase()}</div>
        {editing ? (
          <form onSubmit={handleUpdate} className="edit-profile-form">
            <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Display Name" />
            <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Bio" />
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="btn-cancel">Cancel</button>
          </form>
        ) : (
          <>
            <h2>{profile.displayName || profile.username}</h2>
            <p className="username">@{profile.username}</p>
            <p className="bio">{profile.bio || 'No bio yet'}</p>
            <p className="stats">
              <span>{profile.friends?.length || 0} friends</span>
              <span>{profile.joinedGroups?.length || 0} groups</span>
            </p>
          </>
        )}
        {error && <div className="error-msg">{error}</div>}
        {isOwn && !editing && (
          <div className="profile-actions">
            <button onClick={() => setEditing(true)} className="btn-primary">Edit Profile</button>
            <button onClick={handleDelete} className="btn-danger">Delete Account</button>
          </div>
        )}
        {!isOwn && !isFriend && (
          <button onClick={sendFriendRequest} className="btn-primary">Add Friend</button>
        )}
      </div>
      <div className="profile-posts">
        <h3>Posts</h3>
        {posts.map(post => (
          <div key={post._id} className="post-card">
            <p>{post.content}</p>
            <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        ))}
        {posts.length === 0 && <p>No posts yet</p>}
      </div>
    </div>
  );
}

export default Profile;
