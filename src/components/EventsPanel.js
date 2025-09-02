'use client';

import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { ChevronDown, ChevronUp, Filter } from 'lucide-react';

const EventsPanel = () => {
  const { updates, connected } = useSocket();
  const [collapsed, setCollapsed] = useState(false);
  const [filter, setFilter] = useState('all');
  const [events, setEvents] = useState([]);

  const eventTypes = [
    { id: 'all', name: 'All Events', color: 'text-foreground' },
    { id: 'orders', name: 'Kitchen', color: 'text-orange-400', emoji: '🍳' },
    { id: 'roomService', name: 'Room Service', color: 'text-blue-400', emoji: '🧹' },
    { id: 'reception', name: 'Reception', color: 'text-green-400', emoji: '🏨' },
    { id: 'lights', name: 'Lighting', color: 'text-yellow-400', emoji: '💡' }
  ];

  // Convert socket updates to events
  useEffect(() => {
    const newEvents = [];
    
    Object.entries(updates).forEach(([type, data]) => {
      if (Array.isArray(data)) {
        data.forEach(item => {
          newEvents.push({
            id: `${type}-${item.id}-${Date.now()}`,
            type,
            timestamp: new Date(),
            data: item,
            message: generateEventMessage(type, item)
          });
        });
      } else if (data && typeof data === 'object') {
        // Handle reception data structure
        if (data.checkins) {
          data.checkins.forEach(item => {
            newEvents.push({
              id: `reception-checkin-${item.id}-${Date.now()}`,
              type: 'reception',
              timestamp: new Date(),
              data: item,
              message: `Check-in: Room ${item.room} - ${item.guest}`
            });
          });
        }
        if (data.taxis) {
          data.taxis.forEach(item => {
            newEvents.push({
              id: `reception-taxi-${item.id}-${Date.now()}`,
              type: 'reception',
              timestamp: new Date(),
              data: item,
              message: `Taxi: Room ${item.room} to ${item.destination}`
            });
          });
        }
      }
    });

    if (newEvents.length > 0) {
      setEvents(prev => [...newEvents, ...prev].slice(0, 50)); // Keep last 50 events
    }
  }, [updates]);

  const generateEventMessage = (type, item) => {
    switch (type) {
      case 'orders':
        return `New Order: ${item.item} - Room ${item.room}`;
      case 'roomService':
        return `${item.service} - Room ${item.room}`;
      case 'lights':
        return `Light ${item.status}: Room ${item.room} - ${item.zone}`;
      default:
        return `Update: ${item.type || 'Unknown'}`;
    }
  };

  const filteredEvents = filter === 'all' 
    ? events 
    : events.filter(event => event.type === filter);

  const getEventTypeInfo = (type) => {
    return eventTypes.find(t => t.id === type) || eventTypes[0];
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`bg-card border-l border-border flex flex-col transition-all duration-300 ${collapsed ? 'w-12' : 'w-80'}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground">Live Events</h3>
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-accent/10 rounded-md transition-colors"
          >
            {collapsed ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </div>

        {!collapsed && (
          <div className="mt-3">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Filter</span>
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="limi-input w-full text-sm"
            >
              {eventTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.emoji ? `${type.emoji} ` : ''}{type.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Events List */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm">No events yet</p>
              <p className="text-muted-foreground text-xs mt-1">
                {connected ? 'Waiting for updates...' : 'Disconnected from server'}
              </p>
            </div>
          ) : (
            filteredEvents.map(event => {
              const typeInfo = getEventTypeInfo(event.type);
              return (
                <div key={event.id} className="limi-event-item">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {typeInfo.emoji && (
                        <span className="text-sm">{typeInfo.emoji}</span>
                      )}
                      <span className={`text-xs font-medium ${typeInfo.color}`}>
                        {typeInfo.name}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(event.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{event.message}</p>
                  {event.data.status && (
                    <span className={`limi-status-badge mt-2 inline-block limi-status-${event.data.status === 'completed' ? 'completed' : event.data.status === 'in-progress' ? 'progress' : 'pending'}`}>
                      {event.data.status}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default EventsPanel;
