'use client';

import { useSocket } from '../../contexts/SocketContext';
import { Users, Car, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

const ReceptionDashboard = () => {
  const { updates, emitUpdate } = useSocket();
  const [stats, setStats] = useState({
    checkins: 0,
    checkouts: 0,
    taxiRequests: 0,
    activeGuests: 0
  });

  useEffect(() => {
    const receptionStats = updates.reception.reduce((acc, item) => {
      if (item.type === 'checkin') acc.checkins += 1;
      if (item.type === 'checkout') acc.checkouts += 1;
      if (item.type === 'taxi') acc.taxiRequests += 1;
      if (item.status === 'active') acc.activeGuests += 1;
      return acc;
    }, { checkins: 0, checkouts: 0, taxiRequests: 0, activeGuests: 0 });
    
    setStats(receptionStats);
  }, [updates.reception]);

  const updateItemStatus = (itemId, newStatus) => {
    emitUpdate('update_reception_status', {
      itemId,
      status: newStatus,
      timestamp: new Date().toISOString()
    });
  };

  const getTypeIcon = (type) => {
    const icons = {
      checkin: '🏨',
      checkout: '🚪',
      taxi: '🚕',
      inquiry: '❓'
    };
    return icons[type] || '📋';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || colors.pending;
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Check-ins Today</p>
              <p className="text-2xl font-bold text-blue-600">{stats.checkins}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Check-outs Today</p>
              <p className="text-2xl font-bold text-green-600">{stats.checkouts}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxi Requests</p>
              <p className="text-2xl font-bold text-purple-600">{stats.taxiRequests}</p>
            </div>
            <Car className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Guests</p>
              <p className="text-2xl font-bold text-orange-600">{stats.activeGuests}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Reception Activities */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Reception Activities</h2>
          <p className="text-sm text-gray-600">Check-ins, check-outs, and taxi bookings from AURA</p>
        </div>
        
        <div className="divide-y">
          {updates.reception.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-gray-400 text-4xl mb-2">🏨</div>
              <p className="text-gray-500">No activities yet. Waiting for AURA requests...</p>
            </div>
          ) : (
            updates?.reception?.map((item, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xl">{getTypeIcon(item.type)}</span>
                      <span className="text-lg font-semibold text-gray-900">
                        {item.type === 'taxi' ? 'Taxi Request' : 
                         item.type === 'checkin' ? 'Check-in' :
                         item.type === 'checkout' ? 'Check-out' : item.type}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                        {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      {item.room && (
                        <p className="text-gray-900 font-medium">Room {item.room}</p>
                      )}
                      {item.guestName && (
                        <p className="text-gray-700">Guest: {item.guestName}</p>
                      )}
                      {item.destination && (
                        <p className="text-gray-700">Destination: {item.destination}</p>
                      )}
                      {item.pickupTime && (
                        <p className="text-gray-700">Pickup: {item.pickupTime}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        Requested at {formatTime(item.time)}
                      </p>
                    </div>
                    
                    {item.notes && (
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Note: {item.notes}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {item.status === 'pending' && (
                      <button
                        onClick={() => updateItemStatus(item.id, 'confirmed')}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Confirm
                      </button>
                    )}
                    
                    {item.status === 'confirmed' && (
                      <button
                        onClick={() => updateItemStatus(item.id, 'completed')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Complete
                      </button>
                    )}
                    
                    {(item.status === 'pending' || item.status === 'confirmed') && (
                      <button
                        onClick={() => updateItemStatus(item.id, 'cancelled')}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ReceptionDashboard;
