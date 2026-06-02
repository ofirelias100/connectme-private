# ConnectMe — Social Network

## Prerequisites
- Node.js 16+
- No local MongoDB needed — uses MongoDB Atlas (cloud)

## Setup & Run

### 1. Navigate to the project directory
```bash
cd /Users/ofirelias/Documents/repos/connectme
```

### 2. Install server dependencies (already done)
```bash
npm install
```

### 3. Install client dependencies (already done)
```bash
cd client && npm install && cd ..
```

### 4. Start the server (serves built React app on port 5000)
```bash
npm start
```
Open: http://localhost:5000

### 5. (Optional) Run client in dev mode with hot-reload
Open **two terminals**:
```bash
# Terminal 1 — backend
cd /Users/ofirelias/Documents/repos/connectme
npm start

# Terminal 2 — frontend dev server
cd /Users/ofirelias/Documents/repos/connectme/client
npm start
```
Open: http://localhost:3000

### 6. Or run both concurrently
```bash
cd /Users/ofirelias/Documents/repos/connectme
npm run dev
```

## Seed Database
The database auto-seeds on first start when empty.
To manually re-seed:
```bash
cd /Users/ofirelias/Documents/repos/connectme
npm run seed
```

## Demo Credentials
| Username | Password     |
|----------|-------------|
| alice    | password123 |
| bob      | password123 |
| charlie  | password123 |
| diana    | password123 |
| eve      | password123 |

## Features
- Register / Login with JWT auth
- News feed with create/edit/delete posts
- Groups (public & private) with admin controls
- Friend system with requests/accept/reject
- Real-time chat via Socket.io
- Post search (author + date range + keyword)
- Group search (admin + privacy + min members)
- D3.js analytics (monthly posts bar chart + group size donut)
- HTML5 video player + canvas sketch pad
