'use client';

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Sidebar = ({ activeRole, onRoleChange }) => {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const departments = [
    { id: 'kitchen', name: 'Kitchen Operations' },
    { id: 'room-service', name: 'Room Service' },
    { id: 'reception', name: 'Reception Desk' },
    { id: 'lights', name: 'Lighting Control' },
    ...(user?.role === 'admin' ? [{ id: 'admin', name: 'Admin Panel' }] : [])
  ];

  // Filter departments based on user role - only show current role unless admin
  const visibleDepartments = user?.role === 'admin' 
    ? departments 
    : departments.filter(dept => dept.id === user?.role);

  return (
    <div className={`limi-sidebar h-full flex flex-col transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <Image 
                src="/limi-logo.svg" 
                alt="LIMI" 
                width={80} 
                height={26}
                className="h-6 w-auto"
              />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-accent/10 rounded-md transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {visibleDepartments.map((dept) => (
          <button
            key={dept.id}
            onClick={() => onRoleChange(dept.id)}
            className={`limi-nav-item w-full ${activeRole === dept.id ? 'active' : ''}`}
          >
            {!collapsed && (
              <span className="font-medium">{dept.name}</span>
            )}
          </button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-border">
        {!collapsed && (
          <div className="mb-3">
            <p className="text-sm font-medium text-foreground">{user?.username}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="limi-nav-item w-full text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          {!collapsed && <span className="font-medium">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
