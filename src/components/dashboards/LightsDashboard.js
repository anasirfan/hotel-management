'use client';

import { useSocket } from '../../contexts/SocketContext';
import { Lightbulb, Power, Settings, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

const LightsDashboard = () => {
  const { updates, emitUpdate } = useSocket();
  const [stats, setStats] = useState({
    totalRooms: 0,
    lightsOn: 0,
    lightsOff: 0,
    dimmed: 0
  });

  useEffect(() => {
    const lightStats = updates.lights.reduce((acc, light) => {
      acc.totalRooms += 1;
      if (light.status === 'on') acc.lightsOn += 1;
      if (light.status === 'off') acc.lightsOff += 1;
      if (light.brightness && light.brightness < 100 && light.brightness > 0) acc.dimmed += 1;
      return acc;
    }, { totalRooms: 0, lightsOn: 0, lightsOff: 0, dimmed: 0 });
    
    setStats(lightStats);
  }, [updates.lights]);

  const updateLightStatus = (roomId, newStatus, brightness = null) => {
    emitUpdate('update_light_status', {
      roomId,
      status: newStatus,
      brightness,
      timestamp: new Date().toISOString()
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      on: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      off: 'bg-gray-100 text-gray-800 border-gray-200',
      dimmed: 'bg-orange-100 text-orange-800 border-orange-200'
    };
    return colors[status] || colors.off;
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBrightnessLevel = (brightness) => {
    if (brightness === 0) return 'Off';
    if (brightness <= 25) return 'Very Low';
    if (brightness <= 50) return 'Low';
    if (brightness <= 75) return 'Medium';
    return 'High';
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Rooms</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalRooms}</p>
            </div>
            <Settings className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Lights On</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.lightsOn}</p>
            </div>
            <Lightbulb className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Lights Off</p>
              <p className="text-2xl font-bold text-gray-600">{stats.lightsOff}</p>
            </div>
            <Power className="w-8 h-8 text-gray-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Dimmed</p>
              <p className="text-2xl font-bold text-orange-600">{stats.dimmed}</p>
            </div>
            <Zap className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Lighting Controls */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Room Lighting Controls</h2>
          <p className="text-sm text-gray-600">Real-time lighting status and controls from AURA</p>
        </div>
        
        <div className="divide-y">
          {updates.lights.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-gray-400 text-4xl mb-2">💡</div>
              <p className="text-gray-500">No lighting data yet. Waiting for AURA updates...</p>
            </div>
          ) : (
            updates?.lights?.map((light, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-gray-900">
                        Room {light.room}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(light.status)}`}>
                        {light.status?.charAt(0).toUpperCase() + light.status?.slice(1)}
                      </span>
                      {light.brightness !== undefined && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {light.brightness}% - {getBrightnessLevel(light.brightness)}
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      {light.zone && (
                        <p className="text-gray-700">Zone: {light.zone}</p>
                      )}
                      {light.lightType && (
                        <p className="text-gray-700">Type: {light.lightType}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        Last updated: {formatTime(light.time)}
                      </p>
                    </div>
                    
                    {light.notes && (
                      <p className="text-sm text-gray-600 mt-2 italic">
                        Note: {light.notes}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {light.status === 'off' && (
                      <button
                        onClick={() => updateLightStatus(light.room, 'on', 100)}
                        className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700 transition-colors"
                      >
                        Turn On
                      </button>
                    )}
                    
                    {light.status === 'on' && (
                      <>
                        <button
                          onClick={() => updateLightStatus(light.room, 'dimmed', 50)}
                          className="px-3 py-1 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          Dim
                        </button>
                        <button
                          onClick={() => updateLightStatus(light.room, 'off', 0)}
                          className="px-3 py-1 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          Turn Off
                        </button>
                      </>
                    )}
                    
                    {light.status === 'dimmed' && (
                      <>
                        <button
                          onClick={() => updateLightStatus(light.room, 'on', 100)}
                          className="px-3 py-1 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700 transition-colors"
                        >
                          Brighten
                        </button>
                        <button
                          onClick={() => updateLightStatus(light.room, 'off', 0)}
                          className="px-3 py-1 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                        >
                          Turn Off
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Brightness Slider */}
                {light.status !== 'off' && (
                  <div className="mt-3 pt-3 border-t">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Brightness Control
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={light.brightness || 0}
                        onChange={(e) => {
                          const brightness = parseInt(e.target.value);
                          const status = brightness === 0 ? 'off' : brightness < 100 ? 'dimmed' : 'on';
                          updateLightStatus(light.room, status, brightness);
                        }}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-sm font-medium text-gray-600 w-12">
                        {light.brightness || 0}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LightsDashboard;
