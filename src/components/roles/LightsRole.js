'use client';

import { Lightbulb, Power, Settings, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

const LightsRole = ({ data, onUpdateStatus }) => {
  const [stats, setStats] = useState({
    totalRooms: 0,
    lightsOn: 0,
    lightsOff: 0,
    dimmed: 0
  });

  useEffect(() => {
    const lightStats = data.reduce((acc, light) => {
      acc.totalRooms += 1;
      if (light.light === 'ON') {
        if (light.brightness && light.brightness < 100 && light.brightness > 0) {
          acc.dimmed += 1;
        } else {
          acc.lightsOn += 1;
        }
      } else {
        acc.lightsOff += 1;
      }
      return acc;
    }, { totalRooms: 0, lightsOn: 0, lightsOff: 0, dimmed: 0 });
    
    setStats(lightStats);
  }, [data]);

  const getStatusColor = (status) => {
    const colors = {
      ON: 'limi-status-badge bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
      OFF: 'limi-status-badge bg-muted text-muted-foreground border border-border'
    };
    return colors[status] || colors.OFF;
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
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Rooms</p>
              <p className="text-2xl font-bold text-blue-400">{stats.totalRooms}</p>
            </div>
            <Settings className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Lights On</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.lightsOn}</p>
            </div>
            <Lightbulb className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Lights Off</p>
              <p className="text-2xl font-bold text-foreground">{stats.lightsOff}</p>
            </div>
            <Power className="w-8 h-8 text-muted-foreground" />
          </div>
        </div>
        
        <div className="limi-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Dimmed</p>
              <p className="text-2xl font-bold text-orange-400">{stats.dimmed}</p>
            </div>
            <Zap className="w-8 h-8 text-orange-400" />
          </div>
        </div>
      </div>

      {/* Lighting Controls */}
      <div className="limi-card">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Room Lighting Controls</h2>
          <p className="text-sm text-muted-foreground">Real-time lighting status and controls from AURA</p>
        </div>
        
        <div className="divide-y">
          {data.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <div className="text-muted-foreground text-4xl mb-2"></div>
              <p className="text-muted-foreground">No lighting data yet. Waiting for AURA updates...</p>
            </div>
          ) : (
            data && data?.map((light, index) => (
              <div key={index} className="px-6 py-4 hover:bg-accent/5">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-lg font-semibold text-foreground">
                        Room {light.room}
                      </span>
                      <span className={getStatusColor(light.light)}>
                        {light.light}
                      </span>
                      {light.brightness !== undefined && (
                        <span className="limi-status-badge limi-status-progress">
                          {light.brightness}% - {getBrightnessLevel(light.brightness)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 ml-4">
                    {light.light === 'OFF' && (
                      <button
                        onClick={() => onUpdateStatus(light.room, 'ON', 100)}
                        className="limi-button-primary text-sm"
                      >
                        Turn On
                      </button>
                    )}
                    
                    {light.light === 'ON' && (
                      <>
                        <button
                          onClick={() => onUpdateStatus(light.room, 'ON', 50)}
                          className="limi-button-secondary text-sm"
                        >
                          Dim
                        </button>
                        <button
                          onClick={() => onUpdateStatus(light.room, 'OFF', 0)}
                          className="limi-button-secondary text-sm"
                        >
                          Turn Off
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Brightness Slider */}
                {light.light === 'ON' && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <label className="block text-sm font-medium text-foreground mb-2">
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
                          const status = brightness === 0 ? 'OFF' : 'ON';
                          onUpdateStatus(light.room, status, brightness);
                        }}
                        className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                        style={{
                          background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${light.brightness || 0}%, var(--muted) ${light.brightness || 0}%, var(--muted) 100%)`
                        }}
                      />
                      <span className="text-sm font-medium text-muted-foreground w-12">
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

export default LightsRole;
