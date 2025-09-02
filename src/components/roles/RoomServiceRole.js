'use client';

import { Clock, CheckCircle, AlertTriangle, Bed } from 'lucide-react';
import { useState, useEffect } from 'react';

const RoomServiceRole = ({ data, onUpdateStatus }) => {
  const [stats, setStats] = useState({
    pending: 0,
    'in-progress': 0,
    completed: 0
  });

  useEffect(() => {
    const serviceStats = data.reduce((acc, request) => {
      acc[request.status] = (acc[request.status] || 0) + 1;
      return acc;
    }, { pending: 0, 'in-progress': 0, completed: 0 });
    
    setStats(serviceStats);
  }, [data]);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'limi-status-pending',
      'in-progress': 'limi-status-progress',
      completed: 'limi-status-completed'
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Requests</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-blue-400">{stats['in-progress']}</p>
            </div>
            <Bed className="w-8 h-8 text-blue-400" />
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

      {/* Service Requests List */}
      <div className="limi-card">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Room Service Requests</h2>
          <p className="text-sm text-muted-foreground">Cleaning and maintenance requests from AURA</p>
        </div>
        
        <div className="divide-y">
          {data.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-muted-foreground text-4xl mb-2"></div>
              <p className="text-muted-foreground">No service requests. Waiting for AURA requests...</p>
            </div>
          ) : (
            data && data?.map((request, index) => (
              <div key={index} className="px-6 py-4 hover:bg-accent/5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-foreground">
                        Room {request.room}
                      </span>
                      <span className={`limi-status-badge ${getStatusColor(request.status)}`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="text-foreground font-medium mb-1">{request.request}</p>
                    <p className="text-sm text-muted-foreground">
                      Requested at {formatTime(request.time)}
                    </p>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {request.status === 'pending' && (
                      <button
                        onClick={() => onUpdateStatus(request.id, 'in-progress')}
                        className="limi-button-primary text-sm"
                      >
                        Start Service
                      </button>
                    )}
                    
                    {request.status === 'in-progress' && (
                      <button
                        onClick={() => onUpdateStatus(request.id, 'completed')}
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

export default RoomServiceRole;
