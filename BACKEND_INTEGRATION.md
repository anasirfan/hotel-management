# AURA Hotel Backend Integration Guide

## Socket.IO Server Setup

### 1. Socket.IO Server Configuration

```javascript
const io = require('socket.io')(server, {
  cors: {
    origin: "http://localhost:3000", // Frontend URL
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('Staff member connected:', socket.id);
  
  // Handle authentication
  socket.on('authenticate', (data) => {
    const { token, role } = data;
    // Verify token and join role-specific room
    socket.join(role);
    socket.role = role;
    socket.userId = data.userId;
  });

  socket.on('disconnect', () => {
    console.log('Staff member disconnected:', socket.id);
  });
});
```

### 2. Real-Time Event Broadcasting

When AURA voice assistant processes requests, emit these events:

```javascript
// Kitchen - New food order
io.emit('order_update', {
  id: 123,
  room: 304,
  item: "Pizza Margherita",
  status: "placed",
  time: "2025-09-01T14:20:00Z",
  notes: "Extra cheese" // optional
});

// Room Service - Cleaning request
io.emit('cleaning_update', {
  id: 456,
  room: 201,
  request: "Room Cleaning",
  status: "pending",
  time: "2025-09-01T14:25:00Z"
});

// Reception - Check-in or Taxi
io.emit('reception_update', {
  id: 789,
  type: "taxi", // or "checkin"
  room: 405,
  guest: "John Smith",
  destination: "Airport", // for taxi
  status: "pending",
  time: "2025-09-01T14:30:00Z"
});

// Lights - Status change
io.emit('lights_update', {
  room: 302,
  light: "ON", // or "OFF"
  brightness: 75, // 0-100
  zone: "Main Light", // optional
  time: "2025-09-01T14:35:00Z"
});
```

## REST API Endpoints

### Authentication
```
POST /api/auth/login
Content-Type: application/json

Request:
{
  "username": "staff_member",
  "password": "password123",
  "role": "kitchen"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "username": "staff_member",
    "role": "kitchen"
  }
}
```

### 1. Kitchen API (`/api/orders`)

**GET /api/orders**
```
Headers: Authorization: Bearer {token}

Response:
[
  {
    "id": 1,
    "room": 304,
    "item": "Pizza Margherita",
    "status": "placed", // placed, preparing, ready, completed
    "time": "2025-09-01T14:20:00Z",
    "notes": "Extra cheese"
  },
  {
    "id": 2,
    "room": 210,
    "item": "Chicken Biryani",
    "status": "preparing",
    "time": "2025-09-01T14:25:00Z"
  }
]
```

**PATCH /api/orders/{id}**
```
Headers: Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "status": "preparing"
}

Response:
{
  "success": true,
  "order": {
    "id": 1,
    "room": 304,
    "item": "Pizza Margherita",
    "status": "preparing",
    "time": "2025-09-01T14:20:00Z",
    "updatedAt": "2025-09-01T14:35:00Z"
  }
}
```

### 2. Room Service API (`/api/cleaning`)

**GET /api/cleaning**
```
Headers: Authorization: Bearer {token}

Response:
[
  {
    "id": 1,
    "room": 305,
    "request": "Room Cleaning",
    "status": "pending", // pending, in-progress, completed
    "time": "2025-09-01T14:10:00Z"
  },
  {
    "id": 2,
    "room": 220,
    "request": "Change Towels",
    "status": "completed",
    "time": "2025-09-01T13:50:00Z"
  }
]
```

**PATCH /api/cleaning/{id}**
```
Headers: Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "status": "in-progress"
}

Response:
{
  "success": true,
  "request": {
    "id": 1,
    "room": 305,
    "request": "Room Cleaning",
    "status": "in-progress",
    "time": "2025-09-01T14:10:00Z",
    "updatedAt": "2025-09-01T14:40:00Z"
  }
}
```

### 3. Reception API (`/api/reception`)

**GET /api/reception**
```
Headers: Authorization: Bearer {token}

Response:
{
  "checkins": [
    {
      "id": 1,
      "room": 101,
      "guest": "John Doe",
      "status": "pending", // pending, confirmed, completed
      "time": "2025-09-01T13:00:00Z"
    }
  ],
  "taxis": [
    {
      "id": 1,
      "guest": "Jane Smith",
      "room": 402,
      "destination": "Airport",
      "status": "waiting", // waiting, confirmed, completed, cancelled
      "time": "2025-09-01T14:30:00Z"
    }
  ]
}
```

**PATCH /api/reception/{id}**
```
Headers: Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "status": "confirmed"
}

Response:
{
  "success": true,
  "item": {
    "id": 1,
    "guest": "Jane Smith",
    "room": 402,
    "destination": "Airport",
    "status": "confirmed",
    "time": "2025-09-01T14:30:00Z",
    "updatedAt": "2025-09-01T14:45:00Z"
  }
}
```

### 4. Lights API (`/api/lights`)

**GET /api/lights**
```
Headers: Authorization: Bearer {token}

Response:
[
  {
    "room": 201,
    "light": "ON", // ON, OFF
    "brightness": 100 // 0-100
  },
  {
    "room": 202,
    "light": "OFF",
    "brightness": 0
  }
]
```

**PATCH /api/lights/{room}**
```
Headers: Authorization: Bearer {token}
Content-Type: application/json

Request:
{
  "light": "ON",
  "brightness": 75
}

Response:
{
  "success": true,
  "light": {
    "room": 201,
    "light": "ON",
    "brightness": 75,
    "updatedAt": "2025-09-01T14:50:00Z"
  }
}
```

## Environment Variables

Frontend expects these environment variables:

```env
NEXT_PUBLIC_API_BASE=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=ws://localhost:3001
```

## Error Handling

All API endpoints should return consistent error format:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

Common HTTP status codes:
- 200: Success
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Testing Socket Events

You can test socket events using this Node.js script:

```javascript
const io = require('socket.io-client');
const socket = io('ws://localhost:3001');

// Test order update
socket.emit('order_update', {
  id: 999,
  room: 101,
  item: "Test Pizza",
  status: "placed",
  time: new Date().toISOString()
});
```
