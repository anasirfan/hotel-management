'use client';

import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { useState, useEffect } from 'react';
import { fetchDataByRole, updateOrderStatus, updateCleaningStatus, updateReceptionStatus, updateLightStatus } from '../lib/api';
import Sidebar from './Sidebar';
import EventsPanel from './EventsPanel';
import AdminDashboard from './dashboards/AdminDashboard';
import KitchenRole from './roles/KitchenRole';
import RoomServiceRole from './roles/RoomServiceRole';
import ReceptionRole from './roles/ReceptionRole';
import LightsRole from './roles/LightsRole';

const Dashboard = () => {
  const { user } = useAuth();
  const { connected, updates } = useSocket();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeRole, setActiveRole] = useState(user?.role || 'kitchen');

  // Update active role when user role changes
  useEffect(() => {
    if (user?.role) {
      setActiveRole(user.role);
    }
  }, [user?.role]);

  // Fetch initial data on mount
  useEffect(() => {
    const loadInitialData = async () => {
      if (!activeRole) return;
      
      try {
        setLoading(true);
        const initialData = await fetchDataByRole(activeRole, user?.id);
        setData(initialData);
        setError(null);
      } catch (err) {
        setError('Failed to load data');
        console.error('Error loading initial data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [activeRole, user?.id]);

  // Handle real-time updates from socket
  useEffect(() => {
    if (!activeRole || activeRole === 'admin') return;

    const roleUpdateMap = {
      'kitchen': 'orders',
      'room-service': 'roomService',
      'reception': 'reception',
      'lights': 'lights'
    };

    const updateKey = roleUpdateMap[activeRole];
    if (updateKey && updates[updateKey]) {
      // Merge socket updates with existing data
      const latestUpdates = updates[updateKey];
      if (latestUpdates.length > 0) {
        setData(prevData => {
          // For reception, handle the nested structure
          if (activeRole === 'reception') {
            return latestUpdates[0]; // Reception data is an object with checkins/taxis
          }
          
          // For other roles, merge arrays
          const newItems = latestUpdates.filter(update => 
            !prevData.some(existing => existing.id === update.id)
          );
          return [...newItems, ...prevData];
        });
      }
    }
  }, [updates, activeRole]);

  const handleUpdateStatus = async (itemId, newStatus, brightness = null) => {
    try {
      switch (activeRole) {
        case 'kitchen':
          await updateOrderStatus(itemId, newStatus, user?.id);
          break;
        case 'room-service':
          await updateCleaningStatus(itemId, newStatus, user?.id);
          break;
        case 'reception':
          await updateReceptionStatus(itemId, newStatus, user?.id);
          break;
        case 'lights':
          await updateLightStatus(itemId, newStatus, brightness, user?.id);
          break;
      }
      
      // Update local state optimistically
      setData(prevData => {
        if (activeRole === 'reception') {
          return {
            ...prevData,
            checkins: prevData.checkins?.map(item => 
              item.id === itemId ? { ...item, status: newStatus } : item
            ) || [],
            taxis: prevData.taxis?.map(item => 
              item.id === itemId ? { ...item, status: newStatus } : item
            ) || []
          };
        }
        
        return prevData.map(item => 
          item.id === itemId 
            ? { ...item, status: newStatus, ...(brightness !== null && { brightness }) }
            : item
        );
      });
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleRoleChange = (newRole) => {
    // Only allow role switching for admin users
    if (user?.role === 'admin') {
      setActiveRole(newRole);
    }
  };

  const getDashboardComponent = () => {
    if (loading && activeRole !== 'admin') {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading {activeRole} data...</p>
          </div>
        </div>
      );
    }

    if (error && activeRole !== 'admin') {
      return (
        <div className="limi-card p-6 border-destructive">
          <p className="text-destructive">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="limi-button-primary mt-4"
          >
            Retry
          </button>
        </div>
      );
    }

    switch (activeRole) {
      case 'admin':
        return <AdminDashboard />;
      case 'kitchen':
        return <KitchenRole data={data} onUpdateStatus={handleUpdateStatus} />;
      case 'room-service':
        return <RoomServiceRole data={data} onUpdateStatus={handleUpdateStatus} />;
      case 'reception':
        return <ReceptionRole data={data} onUpdateStatus={handleUpdateStatus} />;
      case 'lights':
        return <LightsRole data={data} onUpdateStatus={handleUpdateStatus} />;
      default:
        return <div className="text-muted-foreground">Invalid role</div>;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <Sidebar activeRole={activeRole} onRoleChange={handleRoleChange} />
      
      {/* Main Content */}
      <div className="flex-1 flex">
        <main className="flex-1 p-6">
          {getDashboardComponent()}
        </main>
        
        {/* Events Panel */}
        <EventsPanel />
      </div>
    </div>
  );
};

export default Dashboard;
