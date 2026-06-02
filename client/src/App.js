import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import GroupList from './components/GroupList';
import GroupDetail from './components/GroupDetail';
import UserList from './components/UserList';
import SearchPosts from './components/SearchPosts';
import SearchGroups from './components/SearchGroups';
import Chat from './components/Chat';
import Analytics from './components/Analytics';
import MediaPage from './components/MediaPage';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('token');
        setToken(null);
      }
    } catch {
      localStorage.removeItem('token');
      setToken(null);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const handleAuth = (userData, tokenValue) => {
    setUser(userData);
    setToken(tokenValue);
    localStorage.setItem('token', tokenValue);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          {user && <Navbar user={user} onLogout={handleLogout} />}
          <main className="main-content">
            <Routes>
              {!user ? (
                <>
                  <Route path="/login" element={<Login onAuth={handleAuth} />} />
                  <Route path="/register" element={<Register onAuth={handleAuth} />} />
                  <Route path="*" element={<Navigate to="/login" />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<Dashboard user={user} token={token} />} />
                  <Route path="/profile/:id" element={<Profile currentUser={user} token={token} onUpdate={fetchMe} />} />
                  <Route path="/users" element={<UserList user={user} token={token} />} />
                  <Route path="/groups" element={<GroupList user={user} token={token} />} />
                  <Route path="/groups/:id" element={<GroupDetail user={user} token={token} />} />
                  <Route path="/search/posts" element={<SearchPosts token={token} />} />
                  <Route path="/search/groups" element={<SearchGroups token={token} />} />
                  <Route path="/chat" element={<Chat user={user} token={token} />} />
                  <Route path="/analytics" element={<Analytics token={token} />} />
                  <Route path="/media" element={<MediaPage />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </>
              )}
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
