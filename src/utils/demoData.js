export const demoData = {
  kitchen: [
    { id: 1, room: 304, item: "Pizza Margherita", status: "placed", time: "2025-09-01T14:20:00Z" },
    { id: 2, room: 210, item: "Chicken Biryani", status: "preparing", time: "2025-09-01T14:25:00Z" },
    { id: 3, room: 405, item: "Caesar Salad", status: "ready", time: "2025-09-01T14:15:00Z" },
    { id: 4, room: 302, item: "Grilled Salmon", status: "completed", time: "2025-09-01T14:00:00Z" },
    { id: 5, room: 501, item: "Pasta Carbonara", status: "placed", time: "2025-09-01T14:30:00Z" }
  ],
  "room-service": [
    { id: 1, room: 305, request: "Clean Room", status: "pending", time: "2025-09-01T14:10:00Z" },
    { id: 2, room: 220, request: "Change Towels", status: "completed", time: "2025-09-01T13:50:00Z" },
    { id: 3, room: 401, request: "Fresh Bedding", status: "in-progress", time: "2025-09-01T14:05:00Z" },
    { id: 4, room: 102, request: "Bathroom Cleaning", status: "pending", time: "2025-09-01T14:20:00Z" },
    { id: 5, room: 303, request: "Minibar Refill", status: "completed", time: "2025-09-01T13:45:00Z" }
  ],
  reception: {
    checkins: [
      { id: 1, room: 101, guest: "John Doe", time: "2025-09-01T13:00:00Z", status: "completed" },
      { id: 2, room: 205, guest: "Sarah Wilson", time: "2025-09-01T14:15:00Z", status: "pending" },
      { id: 3, room: 308, guest: "Mike Johnson", time: "2025-09-01T14:30:00Z", status: "confirmed" }
    ],
    taxis: [
      { id: 1, guest: "Jane Smith", room: 402, destination: "Airport", status: "waiting", time: "2025-09-01T14:30:00Z" },
      { id: 2, guest: "Robert Brown", room: 201, destination: "City Center", status: "confirmed", time: "2025-09-01T15:00:00Z" },
      { id: 3, guest: "Emily Davis", room: 504, destination: "Train Station", status: "completed", time: "2025-09-01T13:30:00Z" }
    ]
  },
  lights: [
    { room: 201, light: "ON", brightness: 100 },
    { room: 202, light: "OFF", brightness: 0 },
    { room: 203, light: "ON", brightness: 75 },
    { room: 301, light: "ON", brightness: 50 },
    { room: 302, light: "OFF", brightness: 0 },
    { room: 401, light: "ON", brightness: 90 },
    { room: 402, light: "ON", brightness: 60 }
  ]
};
