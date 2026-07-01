import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiActivity,
  FiPackage,
  FiCalendar,
  FiFolder,
  FiUsers,
  FiTrendingUp,
  FiDroplet,
  FiFileText,
  FiGlobe,
  FiTarget,
  FiSearch,
  FiShield,
  FiX,
} from 'react-icons/fi';
import { useUIStore } from '@/store';

const Sidebar = () => {
  const location = useLocation();
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: FiHome,
    },
    {
      name: 'Health Report',
      path: '/health-report',
      icon: FiFileText,
    },
    {
      name: 'My Routine',
      path: '/routine',
      icon: FiTarget,
    },
    {
      name: 'Precautions',
      path: '/precautions',
      icon: FiShield,
    },
    {
      name: 'Health Metrics',
      path: '/health-metrics',
      icon: FiActivity,
    },
    {
      name: 'Medicines',
      path: '/medicines',
      icon: FiPackage,
    },
    {
      name: 'Find a doctor',
      path: '/doctors',
      icon: FiSearch,
    },
    {
      name: 'Appointments',
      path: '/appointments',
      icon: FiCalendar,
    },
    {
      name: 'Health Records',
      path: '/health-records',
      icon: FiFolder,
    },
    {
      name: 'Lab Results',
      path: '/lab-results',
      icon: FiTrendingUp,
    },
    {
      name: 'Diabetes',
      path: '/diabetes',
      icon: FiDroplet,
    },
    {
      name: 'Eco footprint',
      path: '/eco',
      icon: FiGlobe,
    },
    {
      name: 'Family',
      path: '/family',
      icon: FiUsers,
    },
  ];

  return (
    <>
      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-0
          w-64
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">H</span>
            </div>
            <span className="text-xl font-heading font-bold text-gray-900">
              HealthTrack
            </span>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close sidebar"
          >
            <FiX className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  // Close sidebar on mobile after clicking
                  if (window.innerWidth < 1024) {
                    toggleSidebar();
                  }
                }}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-all duration-200 font-medium
                  ${
                    isActive
                      ? 'bg-primary-50 text-primary-600 border-l-4 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="flex-shrink-0 p-4 border-t border-gray-200">
          <div className="bg-primary-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-primary-900 mb-1">
              Need Help?
            </h4>
            <p className="text-xs text-primary-700 mb-3">
              Check our documentation for guides and tutorials.
            </p>
            <button className="text-xs text-primary-600 font-medium hover:text-primary-700">
              View Docs →
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;