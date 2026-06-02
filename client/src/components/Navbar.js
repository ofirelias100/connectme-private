import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">ConnectMe</Link>
      </div>
      <div className="nav-links">
        <Link to="/">Feed</Link>
        <Link to="/users">Users</Link>
        <Link to="/groups">Groups</Link>
        <Link to="/search/posts">Search Posts</Link>
        <Link to="/search/groups">Search Groups</Link>
        <Link to="/chat">Chat</Link>
        <Link to="/analytics">Analytics</Link>
        <Link to="/media">Sketch Pad</Link>
      </div>
      <div className="nav-user">
        <Link to={`/profile/${user._id}`}>{user.displayName || user.username}</Link>
        <button onClick={onLogout} className="btn-logout">Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
