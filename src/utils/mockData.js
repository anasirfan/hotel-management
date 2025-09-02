// Mock data generator for testing the dashboard without a backend

export const generateMockOrder = () => {
  const items = [
    'Pizza Margherita', 'Caesar Salad', 'Grilled Salmon', 'Pasta Carbonara',
    'Chicken Tikka Masala', 'Beef Burger', 'Vegetable Stir Fry', 'Fish & Chips',
    'Chocolate Cake', 'Ice Cream Sundae', 'Fresh Fruit Platter', 'Coffee & Pastries'
  ];
  
  const statuses = ['pending', 'preparing', 'ready', 'completed'];
  const rooms = [101, 102, 201, 202, 301, 302, 303, 304, 401, 402, 501, 502];
  
  return {
    id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'order',
    room: rooms[Math.floor(Math.random() * rooms.length)],
    item: items[Math.floor(Math.random() * items.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    time: new Date().toISOString(),
    notes: Math.random() > 0.7 ? 'Extra spicy please' : null
  };
};

export const generateMockRoomService = () => {
  const services = [
    'Room Cleaning', 'Fresh Towels', 'Bed Making', 'Bathroom Cleaning',
    'Minibar Refill', 'AC Maintenance', 'TV Repair', 'Laundry Service',
    'Extra Pillows', 'Room Service Cleanup'
  ];
  
  const statuses = ['pending', 'in-progress', 'completed'];
  const priorities = ['low', 'normal', 'urgent'];
  const rooms = [101, 102, 201, 202, 301, 302, 303, 304, 401, 402, 501, 502];
  
  return {
    id: `service_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'room_service',
    room: rooms[Math.floor(Math.random() * rooms.length)],
    service: services[Math.floor(Math.random() * services.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    priority: priorities[Math.floor(Math.random() * priorities.length)],
    time: new Date().toISOString(),
    estimatedTime: Math.floor(Math.random() * 60) + 15,
    notes: Math.random() > 0.8 ? 'Guest is waiting' : null
  };
};

export const generateMockReception = () => {
  const types = ['checkin', 'checkout', 'taxi', 'inquiry'];
  const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
  const rooms = [101, 102, 201, 202, 301, 302, 303, 304, 401, 402, 501, 502];
  const destinations = ['Airport', 'City Center', 'Train Station', 'Mall', 'Restaurant'];
  const guestNames = ['John Smith', 'Sarah Johnson', 'Mike Wilson', 'Emma Davis', 'Chris Brown'];
  
  const type = types[Math.floor(Math.random() * types.length)];
  
  const baseData = {
    id: `reception_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    time: new Date().toISOString()
  };
  
  if (type === 'taxi') {
    return {
      ...baseData,
      room: rooms[Math.floor(Math.random() * rooms.length)],
      destination: destinations[Math.floor(Math.random() * destinations.length)],
      pickupTime: new Date(Date.now() + Math.random() * 3600000).toLocaleTimeString(),
      guestName: guestNames[Math.floor(Math.random() * guestNames.length)]
    };
  } else {
    return {
      ...baseData,
      room: rooms[Math.floor(Math.random() * rooms.length)],
      guestName: guestNames[Math.floor(Math.random() * guestNames.length)]
    };
  }
};

export const generateMockLights = () => {
  const statuses = ['on', 'off', 'dimmed'];
  const rooms = [101, 102, 201, 202, 301, 302, 303, 304, 401, 402, 501, 502];
  const zones = ['Main Light', 'Bedside', 'Bathroom', 'Balcony', 'Reading Light'];
  const lightTypes = ['LED', 'Halogen', 'Fluorescent', 'Smart Bulb'];
  
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  let brightness = 100;
  
  if (status === 'off') brightness = 0;
  else if (status === 'dimmed') brightness = Math.floor(Math.random() * 80) + 10;
  
  return {
    id: `light_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'lights',
    room: rooms[Math.floor(Math.random() * rooms.length)],
    zone: zones[Math.floor(Math.random() * zones.length)],
    lightType: lightTypes[Math.floor(Math.random() * lightTypes.length)],
    status,
    brightness,
    time: new Date().toISOString()
  };
};

// Function to simulate real-time updates
export const startMockUpdates = (socketContext) => {
  const generators = [
    { fn: generateMockOrder, event: 'order_update', interval: 8000 },
    { fn: generateMockRoomService, event: 'room_service_update', interval: 12000 },
    { fn: generateMockReception, event: 'reception_update', interval: 15000 },
    { fn: generateMockLights, event: 'lights_update', interval: 10000 }
  ];
  
  const intervals = generators.map(({ fn, event, interval }) => {
    return setInterval(() => {
      const mockData = fn();
      // Simulate socket event
      if (socketContext && socketContext.emitUpdate) {
        // For demo purposes, we'll trigger the update handlers directly
        window.dispatchEvent(new CustomEvent(event, { detail: mockData }));
      }
    }, interval);
  });
  
  return () => {
    intervals.forEach(clearInterval);
  };
};
