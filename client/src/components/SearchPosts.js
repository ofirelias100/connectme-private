import React, { useState, useEffect } from 'react';

function SearchPosts({ token }) {
  const [authorId, setAuthorId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');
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
    if (authorId) params.append('authorId', authorId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (keyword) params.append('keyword', keyword);
    try {
      const res = await fetch(`/api/posts/search?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data.posts);
        setSearched(true);
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="search-page">
      <h2>Post Discovery Engine</h2>
      <form onSubmit={handleSearch} className="search-form">
        <div className="form-row">
          <label>Author:
            <select value={authorId} onChange={e => setAuthorId(e.target.value)}>
              <option value="">All Authors</option>
              {users.map(u => <option key={u._id} value={u._id}>{u.displayName || u.username}</option>)}
            </select>
          </label>
          <label>From:
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </label>
          <label>To:
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </label>
          <label>Keyword:
            <input type="text" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Search content..." />
          </label>
        </div>
        <button type="submit" className="btn-primary">Search</button>
      </form>
      {searched && (
        <div className="search-results">
          <h3>{results.length} result{results.length !== 1 ? 's' : ''} found</h3>
          {results.map(post => (
            <div key={post._id} className="post-card">
              <div className="post-header">
                <strong>{post.author?.displayName || post.author?.username}</strong>
                {post.targetGroup && <span className="post-group">in {post.targetGroup.title}</span>}
                <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="post-content">{post.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPosts;
