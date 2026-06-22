import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const icons = {
  feed: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M12 3.1 2 10v11h6v-6h8v6h6V10L12 3.1Zm6 15.9h-2v-6H8v6H4v-7.94l8-5.52 8 5.52V19Z" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-8 0a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-2.7 0-8 1.34-8 4v3h9v-3a4.7 4.7 0 0 1 2-3.7A11 11 0 0 0 8 13Zm8 0a8.9 8.9 0 0 0-1.6.15A5.3 5.3 0 0 1 17 17v3h7v-3c0-2.66-5.3-4-8-4Z" />
    </svg>
  ),
  groups: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M12 2a5 5 0 1 0 5 5 5 5 0 0 0-5-5Zm0 8a3 3 0 1 1 3-3 3 3 0 0 1-3 3Zm9 12v-1c0-3.31-4.03-5-9-5s-9 1.69-9 5v1h18Zm-16-1c.2-1.6 3.3-3 7-3s6.8 1.4 7 3H5Z" />
    </svg>
  ),
  searchPosts: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M10 2a8 8 0 1 0 4.9 14.32l5.39 5.39 1.42-1.42-5.39-5.39A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" />
    </svg>
  ),
  searchGroups: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M21 18.4 16.9 14.3A6.5 6.5 0 1 0 14.3 16.9L18.4 21 21 18.4ZM5 9.5A4.5 4.5 0 1 1 9.5 14 4.5 4.5 0 0 1 5 9.5Z" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M4 2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8l-5 4V4a2 2 0 0 1 1-2Zm0 2v13.17L7.17 16H20V4Z" />
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="M4 13h3v8H4v-8Zm6.5-6h3v14h-3V7ZM17 10h3v11h-3V10Z" />
    </svg>
  ),
  sketch: (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path fill="currentColor" d="m16.5 3.5 4 4L8 20l-5 1 1-5L16.5 3.5Zm0 2.83L6.1 16.73l-.5 2.67 2.67-.5L18.67 8.5 16.5 6.33ZM15.09 4.91l1.42-1.41 4 4-1.42 1.41-4-4Z" />
    </svg>
  ),
};

function Navbar({ user, onLogout }) {
  const initial = (user.displayName || user.username || '?')[0].toUpperCase();
  const links = [
    { to: '/', icon: icons.feed, label: 'Feed', end: true },
    { to: '/users', icon: icons.users, label: 'Users' },
    { to: '/groups', icon: icons.groups, label: 'Groups' },
    { to: '/search/posts', icon: icons.searchPosts, label: 'Search Posts' },
    { to: '/search/groups', icon: icons.searchGroups, label: 'Search Groups' },
    { to: '/chat', icon: icons.chat, label: 'Chat' },
    { to: '/analytics', icon: icons.analytics, label: 'Analytics' },
    { to: '/media', icon: icons.sketch, label: 'Sketch Pad' },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <header className="mobile-topbar">
        <Link to="/" className="mobile-brand">
          <span className="brand-mark">C</span>
          <span className="brand-text">ConnectMe</span>
        </Link>
        <Link to={`/profile/${user._id}`} className="mobile-avatar" title="Profile">{initial}</Link>
      </header>

      {/* Sidebar (desktop) / bottom tab bar (mobile) */}
      <nav className="sidebar">
        <Link to="/" className="sidebar-brand">
          <span className="brand-mark">C</span>
          <span className="brand-text">ConnectMe</span>
        </Link>

        <ul className="sidebar-nav">
          {links.map(l => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.end}
                className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
              >
                <span className="nav-icon">{l.icon}</span>
                <span className="nav-label">{l.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="sidebar-user">
          <Link to={`/profile/${user._id}`} className="user-chip">
            <span className="user-avatar">{initial}</span>
            <span className="user-meta">
              <span className="user-name">{user.displayName || user.username}</span>
              <span className="user-handle">@{user.username}</span>
            </span>
          </Link>
          <button onClick={onLogout} className="btn-logout" title="Logout">Logout</button>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
