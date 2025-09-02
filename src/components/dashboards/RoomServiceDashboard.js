'use client';

import { useSocket } from '../../contexts/SocketContext';
import { Clock, CheckCircle, AlertTriangle, Bed } from 'lucide-react';
import { useState, useEffect } from 'react';

const RoomServiceDashboard = () => {
  const { updates, emitUpdate } = useSocket();
  const [stats, setStats] = useState({
    pending: 0,
    'in-progress': 0,
    completed: 0,
    urgent: 0
  });

  useEffect(() => {
    const serviceStats = updates.roomService.reduce((acc, request) => {
      acc[request.status] = (acc[request.status] || 0) + 1;
      if (request.priority === 'urgent') acc.urgent += 1;
      return acc;
    }, { pending: 0, 'in-progress': 0, completed: 0, urgent: 0 });
    
    setStats(serviceStats);
  }, [updates.roomService]);

  const updateRequestStatus = (requestId, newStatus) => {
    emitUpdate('update_room_service_status', {
      requestId,
      status: newStatus,
      timestamp: new Date().toISOString()
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'in-progress': 'bg-blue-100 text-blue-800 border-blue-200',
      completed: 'bg-green-100 text-green-800 border-green-200'
    };
    return colors[status] || colors.pending;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-gray-100 text-gray-600',
      normal: 'bg-blue-100 text-blue-600',
      urgent: 'bg-red-100 text-red-600'
    };
    return colors[priority] || colors.normal;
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
              <p className="text-sm font-medium text-gray-600">Pending Requests</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-blue-600">{stats['in-progress']}</p>
            </div>
            <Bed className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Urgent</p>
              <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      {/* Service Requests List */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Room Service Requests</h2>
          <p className="text-sm text-gray-600">Cleaning and maintenance requests from AURA</p>
        </div>
        
        <div className="divide-y">
          {updates.roomService.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-gray-400 text-4xl mb-2">🧹</div>
              <p className="text-gray-500">No service requests. Waiting for AURA requests...</p>
            </div>
          ) : (
            updates?.roomService?.map((request, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-gray-900">
                        Room {request.room}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                        {request.priority?.toUpperCase() || 'NORMAL'}
                      </span>
                    </div>
                    
                    <p className="text-gray-900 font-medium mb-1">{request.service}</p>
                    <p className="text-sm text-gray-500">
                      Requested at {formatTime(request.time)}
                    </p>
                    
                    {request.notes && (
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Note: {request.notes}
                      </p>
                    )}
                    
                    {request.estimatedTime && (
                      <p className="text-sm text-blue-600 mt-1">
                        Estimated time: {request.estimatedTime} minutes
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {request.status === 'pending' && (
                      <button
                        onClick={() => updateRequestStatus(request.id, 'in-progress')}
                        className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Start Service
                      </button>
                    )}
                    
                    {request.status === 'in-progress' && (
                      <button
                        onClick={() => updateRequestStatus(request.id, 'completed')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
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

export default RoomServiceDashboard;
