'use client';

import { useState, useEffect } from 'react';
import { Clock, CheckCircle, AlertCircle, Users } from 'lucide-react';
import { updateOrderStatus } from '../../lib/api';

const KitchenRole = ({ data, onUpdateStatus }) => {
  const [stats, setStats] = useState({
    placed: 0,
    preparing: 0,
    ready: 0,
    completed: 0
  });

  useEffect(() => {
    // Calculate stats from orders
    const orderStats = data.reduce((acc, order) => {
      const status = order.status === 'pending' ? 'placed' : order.status;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, { placed: 0, preparing: 0, ready: 0, completed: 0 });
    
    setStats(orderStats);
  }, [data]);

  const getStatusColor = (status) => {
    const colors = {
      placed: 'limi-status-pending',
      pending: 'limi-status-pending',
      preparing: 'limi-status-progress',
      ready: 'limi-status-completed',
      completed: 'limi-status-badge bg-muted text-muted-foreground'
    };
    return colors[status] || colors.placed;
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
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">New Orders</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.placed}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Preparing</p>
              <p className="text-2xl font-bold text-blue-400">{stats.preparing}</p>
            </div>
            <Users className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Ready</p>
              <p className="text-2xl font-bold text-emerald-400">{stats.ready}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-emerald-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-foreground">{stats.completed}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="limi-card">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Live Food Orders</h2>
          <p className="text-sm text-muted-foreground">Real-time updates from AURA voice assistant</p>
        </div>
        
        <div className="divide-y">
          {data.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-muted-foreground text-4xl mb-2">🍽️</div>
              <p className="text-muted-foreground">No orders yet. Waiting for AURA requests...</p>
            </div>
          ) : (
            data && data?.map((order, index) => (
              <div key={index} className="px-6 py-4 hover:bg-accent/5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-foreground">
                        Room {order.room}
                      </span>
                      <span className={`limi-status-badge ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    
                    <p className="text-foreground font-medium mb-1">{order.item}</p>
                    <p className="text-sm text-muted-foreground">
                      Ordered at {formatTime(order.time)}
                    </p>
                    
                    {order.notes && (
                      <p className="text-sm text-muted-foreground mt-2 italic">
                        Note: {order.notes}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {(order.status === 'placed' || order.status === 'pending') && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'preparing')}
                        className="limi-button-primary text-sm"
                      >
                        Start Preparing
                      </button>
                    )}
                    
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'ready')}
                        className="limi-button-primary text-sm"
                      >
                        Mark Ready
                      </button>
                    )}
                    
                    {order.status === 'ready' && (
                      <button
                        onClick={() => onUpdateStatus(order.id, 'completed')}
                        className="limi-button-secondary text-sm"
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

export default KitchenRole;
