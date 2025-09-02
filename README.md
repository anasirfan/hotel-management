# LIMI Food Management Dashboard

A real-time dark-themed food management dashboard built with Next.js, Tailwind CSS, and Socket.IO for restaurant and hotel staff to manage orders, room service, and operations through an integrated management system.

## Features

### 🌙 Dark-Themed Professional UI
- Modern dark mode design with LIMI branding colors
- Charleston Green (#292929), Soft Beige (#f3ebe2), Emerald (#10b981) palette
- Clean, minimal interface with excellent contrast ratios

### 🏨 Role-Based Access Control
- **Kitchen Staff**: Monitor and manage food orders in real-time
- **Room Service**: Handle cleaning and maintenance requests
- **Reception**: Manage check-ins, check-outs, and guest services
- **Lighting Control**: Monitor and control room lighting systems
- **Admin Panel**: Centralized management with analytics and user control

### 🔄 Real-Time Updates
- Socket.IO integration for live updates across all panels
- Instant notifications for new requests
- Real-time activity feed with filtering capabilities
- Cross-dashboard data synchronization

### 📱 Enhanced Navigation
- **Persistent Sidebar**: Quick access to all departments and settings
- **Collapsible Event Panel**: Real-time activity logs with category filters
- **Responsive Design**: Mobile-first approach with modern UI patterns

### 📊 Advanced Admin Dashboard
- Centralized hub for all staff activities
- User and role management
- Analytics widgets (orders by status, staff activity, insights)
- Activity logs and system monitoring
- Real-time event aggregation

## Tech Stack

- **Frontend**: Next.js 15.5.2 with React 19
- **Styling**: Tailwind CSS 4 (dark mode optimized)
- **Real-time**: Socket.IO Client
- **Icons**: Lucide React
- **State Management**: React Context API

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Demo Login

Use any username/password combination with one of these roles:
- `kitchen` - Kitchen Operations Dashboard
- `room-service` - Room Service Management
- `reception` - Reception Desk Operations  
- `lights` - Lighting Control System
- `admin` - Administrative Panel with full access

## Socket.IO Backend Integration

The dashboard connects to a Socket.IO backend server. Configure the backend URL:

```javascript
// Default: ws://localhost:3001
const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'ws://localhost:3001')
```

### Expected Socket Events

#### Incoming Events (from AURA backend):
- `order_update` - New food orders
- `room_service_update` - Cleaning/maintenance requests
- `reception_update` - Check-ins, check-outs, taxi bookings
- `lights_update` - Lighting control updates

#### Outgoing Events (to backend):
- `update_order_status` - Kitchen staff updates
- `update_room_service_status` - Room service updates
- `update_reception_status` - Reception updates
- `update_light_status` - Lighting control updates

### Example Payload Structure

```javascript
// Food Order
{
  "type": "order",
  "room": 304,
  "item": "Pizza Margherita", 
  "status": "placed",
  "time": "2025-09-01T14:20:00Z",
  "notes": "Extra spicy please"
}

// Room Service
{
  "type": "room_service",
  "room": 201,
  "service": "Room Cleaning",
  "status": "pending",
  "priority": "normal",
  "time": "2025-09-01T14:25:00Z"
}

// Reception
{
  "type": "taxi",
  "room": 405,
  "destination": "Airport",
  "pickupTime": "15:30",
  "status": "confirmed",
  "time": "2025-09-01T14:30:00Z"
}

// Lighting
{
  "type": "lights",
  "room": 302,
  "zone": "Main Light",
  "status": "on",
  "brightness": 75,
  "time": "2025-09-01T14:35:00Z"
}
```

## Project Structure

```
src/
├── app/
│   ├── layout.js          # Root layout with providers
│   ├── page.js            # Main page with auth routing
│   └── globals.css        # Global styles
├── components/
│   ├── LoginForm.js       # Authentication component
│   ├── Dashboard.js       # Main dashboard layout
│   └── dashboards/        # Role-specific dashboards
│       ├── KitchenDashboard.js
│       ├── RoomServiceDashboard.js
│       ├── ReceptionDashboard.js
│       └── LightsDashboard.js
├── contexts/
│   ├── AuthContext.js     # Authentication state
│   └── SocketContext.js   # Socket.IO integration
└── utils/
    └── mockData.js        # Demo data generators
```

## Development

### Building for Production
```bash
npm run build
npm start
```

### Key Features Implementation

1. **Authentication**: Role-based login with localStorage persistence
2. **Real-time Updates**: Socket.IO context provider with event handling
3. **Dashboard Components**: Modular, reusable components for each department
4. **State Management**: React Context for global state and real-time data
5. **Responsive Design**: Mobile-first approach with Tailwind CSS

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the AURA Hotel Automation System.
