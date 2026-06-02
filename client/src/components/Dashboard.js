import React, { useState, useEffect, useRef } from 'react';
import $ from 'jquery';

function Dashboard({ user, token }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const feedRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const $el = $(feedRef.current);
    $.ajax({
      url: '/api/posts',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      success: (data) => {
        setPosts(data.posts);
        $el.addClass('loaded');
      },
      error: () => $el.addClass('error')
    });
    return () => { $el.removeClass('loaded error'); };
  }, [token]);

  const createPost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const formData = new FormData();
      formData.append('content', content);
      if (mediaFile) {
        formData.append('media', mediaFile);
      }
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        const data = await res.json();
        setPosts([data.post, ...posts]);
        setContent('');
        setMediaFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } catch (err) { console.error(err); }
  };

  const updatePost = async (id) => {
    if (!editContent.trim()) return;
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: editContent })
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(posts.map(p => p._id === id ? data.post : p));
        setEditingId(null);
      }
    } catch (err) { console.error(err); }
  };

  const deletePost = async (id) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setPosts(posts.filter(p => p._id !== id));
    } catch (err) { console.error(err); }
  };

  return (
    <div className="dashboard" ref={feedRef}>
      <h1>News Feed</h1>
      <form onSubmit={createPost} className="post-form">
        <textarea value={content} onChange={e => setContent(e.target.value)}
          placeholder="What's on your mind?" required minLength={1} />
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
      <div className="posts-feed">
        {posts.map(post => (
          <div key={post._id} className="post-card">
            <div className="post-header">
              <strong>{post.author?.displayName || post.author?.username}</strong>
              {post.targetGroup && <span className="post-group">in {post.targetGroup.title}</span>}
              <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            {editingId === post._id ? (
              <div className="edit-form">
                <textarea value={editContent} onChange={e => setEditContent(e.target.value)} />
                <button onClick={() => updatePost(post._id)} className="btn-small">Save</button>
                <button onClick={() => setEditingId(null)} className="btn-small btn-cancel">Cancel</button>
              </div>
            ) : (
              <>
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
              </>
            )}
            {post.author?._id === user._id && editingId !== post._id && (
              <div className="post-actions">
                <button onClick={() => { setEditingId(post._id); setEditContent(post.content); }} className="btn-small">Edit</button>
                <button onClick={() => deletePost(post._id)} className="btn-small btn-danger">Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
