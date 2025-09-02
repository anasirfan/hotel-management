'use client';

import { Users, Car, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

const ReceptionRole = ({ data, onUpdateStatus }) => {
  const [stats, setStats] = useState({
    checkins: 0,
    taxis: 0,
    pending: 0,
    completed: 0
  });

  useEffect(() => {
    const checkins = data.checkins || [];
    const taxis = data.taxis || [];
    const allItems = [...checkins, ...taxis];
    
    const receptionStats = allItems.reduce((acc, item) => {
      if (item.status === 'pending') acc.pending += 1;
      if (item.status === 'completed') acc.completed += 1;
      return acc;
    }, { checkins: checkins.length, taxis: taxis.length, pending: 0, completed: 0 });
    
    setStats(receptionStats);
  }, [data]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'limi-status-pending',
      confirmed: 'limi-status-progress',
      completed: 'limi-status-completed',
      cancelled: 'limi-status-badge bg-destructive/20 text-destructive border-destructive/30'
    };
    return colors[status] || colors.pending;
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const allItems = [
    ...(data.checkins || [])?.map(item => ({ ...item, type: 'checkin' })),
    ...(data.taxis || [])?.map(item => ({ ...item, type: 'taxi' }))
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Check-ins</p>
              <p className="text-2xl font-bold text-blue-400">{stats.checkins}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Taxi Requests</p>
              <p className="text-2xl font-bold text-purple-400">{stats.taxis}</p>
            </div>
            <Car className="w-8 h-8 text-purple-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-emerald-400">{stats.completed}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Reception Activities */}
      <div className="limi-card">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Reception Activities</h2>
          <p className="text-sm text-muted-foreground">Check-ins and taxi bookings from AURA</p>
        </div>
        
        <div className="divide-y">
          {allItems.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-muted-foreground text-4xl mb-2"></div>
              <p className="text-muted-foreground">No activities yet. Waiting for AURA requests...</p>
            </div>
          ) : (
            allItems && allItems?.map((item, index) => (
              <div key={index} className="px-6 py-4 hover:bg-accent/5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-foreground">
                        {item.type === 'checkin' ? 'Check-in' : 'Taxi Request'}
                      </span>
                      <span className={`limi-status-badge ${getStatusColor(item.status)}`}>
                        {item.status?.charAt(0).toUpperCase() + item.status?.slice(1)}
                      </span>
                    </div>
                    
                    <div className="space-y-1">
                      {item.room && (
                        <p className="text-foreground font-medium">Room {item.room}</p>
                      )}
                      {item.guest && (
                        <p className="text-muted-foreground">Guest: {item.guest}</p>
                      )}
                      {item.destination && (
                        <p className="text-muted-foreground">Destination: {item.destination}</p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {formatTime(item.time)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {item.status === 'pending' && (
                      <button
                        onClick={() => onUpdateStatus(item.id, 'confirmed')}
                        className="limi-button-primary text-sm"
                      >
                        Confirm
                      </button>
                    )}
                    
                    {item.status === 'confirmed' && (
                      <button
                        onClick={() => onUpdateStatus(item.id, 'completed')}
                        className="limi-button-primary text-sm"
                      >
                        Complete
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

export default ReceptionRole;
