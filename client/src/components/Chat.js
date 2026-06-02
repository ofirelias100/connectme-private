import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

function Chat({ user, token }) {
  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing, setTyping] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Fetch friends
    fetch(`/api/users/${user._id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setFriends(d.user?.friends || []))
      .catch(() => {});

    // Connect to same origin so it works regardless of port
    const socketUrl = window.location.origin;
    const socket = io(socketUrl, { auth: { token } });
    socketRef.current = socket;

    socket.on('online_users', (users) => setOnlineUsers(users));
    socket.on('new_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    socket.on('message_sent', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    socket.on('user_typing', () => {
      setTyping(true);
      setTimeout(() => setTyping(false), 2000);
    });

    return () => socket.disconnect();
  }, [user._id, token]);

  useEffect(() => {
    if (selectedFriend) {
      fetch(`/api/messages/${selectedFriend._id}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => setMessages(d.messages || []))
        .catch(() => {});
    }
  }, [selectedFriend, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim() || !selectedFriend) return;
    socketRef.current.emit('private_message', {
      receiverId: selectedFriend._id,
      content: input.trim()
    });
    setInput('');
  };

  const handleTyping = () => {
    if (selectedFriend) {
      socketRef.current.emit('typing', { receiverId: selectedFriend._id });
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <h3>Friends</h3>
        {friends.map(friend => (
          <div key={friend._id}
            className={`chat-friend ${selectedFriend?._id === friend._id ? 'active' : ''}`}
            onClick={() => setSelectedFriend(friend)}>
            <div className="avatar-small">{(friend.displayName || friend.username)[0].toUpperCase()}</div>
            <span>{friend.displayName || friend.username}</span>
            {onlineUsers.includes(friend._id) && <span className="online-dot">●</span>}
          </div>
        ))}
        {friends.length === 0 && <p className="no-friends">Add friends to start chatting</p>}
      </div>
      <div className="chat-main">
        {selectedFriend ? (
          <>
            <div className="chat-header">
              <h3>{selectedFriend.displayName || selectedFriend.username}</h3>
              {typing && <span className="typing-indicator">typing...</span>}
            </div>
            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div key={msg._id || i} className={`chat-msg ${msg.sender?._id === user._id || msg.sender === user._id ? 'sent' : 'received'}`}>
                  <p>{msg.content}</p>
                  <span className="msg-time">{new Date(msg.createdAt).toLocaleTimeString()}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="chat-input">
              <input value={input} onChange={e => { setInput(e.target.value); handleTyping(); }}
                placeholder="Type a message..." />
              <button type="submit" className="btn-primary">Send</button>
            </form>
          </>
        ) : (
          <div className="chat-placeholder">
            <p>Select a friend to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
