'use client';

import { useState, useEffect } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { fetchDataByRole } from '../../lib/api';
import { BarChart3, Users, Activity, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const { updates, connected } = useSocket();
  const [dashboardData, setDashboardData] = useState({
    kitchen: [],
    roomService: [],
    reception: { checkins: [], taxis: [] },
    lights: []
  });
  const [stats, setStats] = useState({
    totalOrders: 0,
    activeServices: 0,
    todayCheckins: 0,
    lightsOn: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch data from all departments
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [kitchen, roomService, reception, lights] = await Promise.all([
          fetchDataByRole('kitchen', 'admin-token'),
          fetchDataByRole('room-service', 'admin-token'),
          fetchDataByRole('reception', 'admin-token'),
          fetchDataByRole('lights', 'admin-token')
        ]);

        setDashboardData({ kitchen, roomService, reception, lights });
        
        // Calculate stats
        setStats({
          totalOrders: kitchen.length,
          activeServices: roomService.filter(s => s.status !== 'completed').length,
          todayCheckins: reception.checkins?.length || 0,
          lightsOn: lights.filter(l => l.status === 'on').length
        });
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // Update data from socket
  useEffect(() => {
    if (updates.orders) {
      setDashboardData(prev => ({ ...prev, kitchen: updates.orders }));
      setStats(prev => ({ ...prev, totalOrders: updates.orders.length }));
    }
    if (updates.roomService) {
      setDashboardData(prev => ({ ...prev, roomService: updates.roomService }));
      setStats(prev => ({ 
        ...prev, 
        activeServices: updates.roomService.filter(s => s.status !== 'completed').length 
      }));
    }
    if (updates.reception) {
      setDashboardData(prev => ({ ...prev, reception: updates.reception }));
      setStats(prev => ({ 
        ...prev, 
        todayCheckins: updates.reception.checkins?.length || 0 
      }));
    }
    if (updates.lights) {
      setDashboardData(prev => ({ ...prev, lights: updates.lights }));
      setStats(prev => ({ 
        ...prev, 
        lightsOn: updates.lights.filter(l => l.status === 'on').length 
      }));
    }
  }, [updates]);

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="limi-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  const DepartmentCard = ({ title, data, type }) => {
    const getStatusCount = (status) => {
      if (type === 'reception') {
        const allItems = [...(data.checkins || []), ...(data.taxis || [])];
        return allItems.filter(item => item.status === status).length;
      }
      return Array.isArray(data) ? data.filter(item => item.status === status).length : 0;
    };

    const totalItems = type === 'reception' 
      ? (data.checkins?.length || 0) + (data.taxis?.length || 0)
      : Array.isArray(data) ? data.length : 0;

    return (
      <div className="limi-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        </div>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Total Items</span>
            <span className="font-semibold text-foreground">{totalItems}</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div className="text-center">
              <div className="limi-status-badge limi-status-pending">
                {getStatusCount('pending')}
              </div>
              <p className="text-muted-foreground mt-1">Pending</p>
            </div>
            <div className="text-center">
              <div className="limi-status-badge limi-status-progress">
                {getStatusCount('in-progress')}
              </div>
              <p className="text-muted-foreground mt-1">Active</p>
            </div>
            <div className="text-center">
              <div className="limi-status-badge limi-status-completed">
                {getStatusCount('completed')}
              </div>
              <p className="text-muted-foreground mt-1">Done</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Centralized view of all hotel operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${connected ? 'bg-emerald-500' : 'bg-red-500'}`} />
          <span className="text-sm text-muted-foreground">
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={BarChart3}
          color="bg-orange-500/20 text-orange-400"
        />
        <StatCard
          title="Active Services"
          value={stats.activeServices}
          icon={Activity}
          color="bg-blue-500/20 text-blue-400"
        />
        <StatCard
          title="Today's Check-ins"
          value={stats.todayCheckins}
          icon={Users}
          color="bg-green-500/20 text-green-400"
        />
        <StatCard
          title="Lights On"
          value={stats.lightsOn}
          icon={TrendingUp}
          color="bg-yellow-500/20 text-yellow-400"
        />
      </div>

      {/* Department Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DepartmentCard
          title="Kitchen Operations"
          data={dashboardData.kitchen}
          type="kitchen"
        />
        <DepartmentCard
          title="Room Service"
          data={dashboardData.roomService}
          type="roomService"
        />
        <DepartmentCard
          title="Reception Desk"
          data={dashboardData.reception}
          type="reception"
        />
        <DepartmentCard
          title="Lighting Control"
          data={dashboardData.lights}
          type="lights"
        />
      </div>

      {/* Recent Activity */}
      <div className="limi-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {Object.entries(updates).map(([type, data]) => {
            if (!data || (Array.isArray(data) && data.length === 0)) return null;
            
            const items = Array.isArray(data) ? data.slice(0, 3) : 
              type === 'reception' ? [...(data.checkins?.slice(0, 2) || []), ...(data.taxis?.slice(0, 1) || [])] : [];
            
            return items.map((item, index) => (
              <div key={`${type}-${index}`} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.item || item.service || item.guest || `Room ${item.room}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Room {item.room} • {item.time || 'Just now'}
                    </p>
                  </div>
                </div>
                <span className={`limi-status-badge limi-status-${item.status === 'completed' ? 'completed' : item.status === 'in-progress' ? 'progress' : 'pending'}`}>
                  {item.status}
                </span>
              </div>
            ));
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
