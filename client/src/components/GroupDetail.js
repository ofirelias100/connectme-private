import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function GroupDetail({ user, token }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const isAdmin = group?.admin?._id === user._id;
  const isMember = group?.members?.some(m => m._id === user._id);

  const fetchGroup = useCallback(async () => {
    try {
      const res = await fetch(`/api/groups/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setGroup(data.group);
        setTitle(data.group.title);
        setDescription(data.group.description);
        setIsPrivate(data.group.isPrivate);
      }
    } catch (err) { console.error(err); }
  }, [id, token]);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`/api/posts/group/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const data = await res.json(); setPosts(data.posts); }
    } catch (err) { console.error(err); }
  }, [id, token]);

  useEffect(() => { fetchGroup(); fetchPosts(); }, [fetchGroup, fetchPosts]);

  const createPost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('targetGroup', id);
      if (mediaFile) {
        formData.append('media', mediaFile);
      }
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setContent('');
        setMediaFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        fetchPosts();
      }
      else { const d = await res.json(); setError(d.error); }
    } catch (err) { setError('Network error'); }
  };

  const updateGroup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/groups/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, description, isPrivate })
      });
      if (res.ok) { setEditing(false); fetchGroup(); }
      else { const d = await res.json(); setError(d.error); }
    } catch (err) { setError('Network error'); }
  };

  const deleteGroup = async () => {
    if (!window.confirm('Delete this group and all its posts?')) return;
    try {
      const res = await fetch(`/api/groups/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) navigate('/groups');
    } catch (err) { setError('Network error'); }
  };

  const leaveGroup = async () => {
    try {
      const res = await fetch(`/api/groups/${id}/leave`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });
      if (res.ok) navigate('/groups');
    } catch (err) { setError('Network error'); }
  };

  const handleRequest = async (userId, action) => {
    try {
      await fetch(`/api/groups/${id}/handle-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ userId, action })
      });
      fetchGroup();
    } catch (err) { console.error(err); }
  };

  const deletePost = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchPosts();
    } catch (err) { console.error(err); }
  };

  if (!group) return <div className="loading">Loading...</div>;

  return (
    <div className="group-detail">
      {error && <div className="error-msg">{error}</div>}
      <div className="group-header-card">
        {editing ? (
          <form onSubmit={updateGroup} className="edit-form">
            <input value={title} onChange={e => setTitle(e.target.value)} />
            <textarea value={description} onChange={e => setDescription(e.target.value)} />
            <label className="checkbox-label">
              <input type="checkbox" checked={isPrivate} onChange={e => setIsPrivate(e.target.checked)} /> Private
            </label>
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" onClick={() => setEditing(false)} className="btn-cancel">Cancel</button>
          </form>
        ) : (
          <>
            <h2>{group.title} {group.isPrivate && '🔒'}</h2>
            <p>{group.description}</p>
            <p className="group-meta">Admin: {group.admin?.displayName} | {group.members?.length} members</p>
          </>
        )}
        <div className="group-actions">
          {isAdmin && !editing && (
            <>
              <button onClick={() => setEditing(true)} className="btn-primary">Edit</button>
              <button onClick={deleteGroup} className="btn-danger">Delete Group</button>
            </>
          )}
          {isMember && !isAdmin && <button onClick={leaveGroup} className="btn-cancel">Leave Group</button>}
        </div>
      </div>

      {isAdmin && group.pendingRequests?.length > 0 && (
        <div className="pending-requests">
          <h3>Pending Requests</h3>
          {group.pendingRequests.map(req => (
            <div key={req._id} className="request-card">
              <span>{req.displayName || req.username}</span>
              <button onClick={() => handleRequest(req._id, 'accept')} className="btn-small btn-primary">Accept</button>
              <button onClick={() => handleRequest(req._id, 'reject')} className="btn-small btn-danger">Reject</button>
            </div>
          ))}
        </div>
      )}

      {isMember && (
        <form onSubmit={createPost} className="post-form">
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Post in this group..." required />
          <div className="media-upload-row">
            <label className="file-upload-label">
              📎 Attach Photo/Video
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*,video/*"
                onChange={e => setMediaFile(e.target.files[0] || null)}
                style={{ display: 'none' }}
              />
            </label>
            {mediaFile && <span className="file-name">{mediaFile.name}</span>}
          </div>
          <button type="submit" className="btn-primary">Post</button>
        </form>
      )}

      <div className="posts-feed">
        {posts.map(post => (
          <div key={post._id} className="post-card">
            <div className="post-header">
              <strong>{post.author?.displayName || post.author?.username}</strong>
              <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="post-content">{post.content}</p>
            {post.mediaFilename && post.mediaType === 'image' && (
              <div className="post-media">
                <img src={`/api/media/${post.mediaFilename}`} alt="Post media" />
              </div>
            )}
            {post.mediaFilename && post.mediaType === 'video' && (
              <div className="post-media">
                <video controls preload="metadata">
                  <source src={`/api/media/${post.mediaFilename}`} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            )}
            {(post.author?._id === user._id || isAdmin) && (
              <button onClick={() => deletePost(post._id)} className="btn-small btn-danger">Delete</button>
            )}
          </div>
        ))}
      </div>

      <div className="members-list">
        <h3>Members</h3>
        {group.members?.map(m => (
          <span key={m._id} className="member-tag">{m.displayName || m.username}</span>
        ))}
      </div>
    </div>
  );
}

export default GroupDetail;
