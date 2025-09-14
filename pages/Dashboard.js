import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Store, Star, Users, BarChart3 } from 'lucide-react';

const Dashboard = () => {
  const { user, isAdmin, isStoreOwner, isUser } = useAuth();

  const getWelcomeMessage = () => {
    if (isAdmin()) return 'Welcome to Admin Dashboard';
    if (isStoreOwner()) return 'Welcome to Store Owner Dashboard';
    return 'Welcome to Store Rating App';
  };

  const getQuickActions = () => {
    if (isAdmin()) {
      return [
        { name: 'Manage Users', href: '/admin/users', icon: Users, color: 'bg-blue-500' },
        { name: 'Manage Stores', href: '/admin/stores', icon: Store, color: 'bg-green-500' },
        { name: 'View Analytics', href: '/admin', icon: BarChart3, color: 'bg-purple-500' },
      ];
    }
    
    if (isStoreOwner()) {
      return [
        { name: 'Store Dashboard', href: '/store-owner', icon: BarChart3, color: 'bg-blue-500' },
        { name: 'View Profile', href: '/profile', icon: Users, color: 'bg-green-500' },
      ];
    }
    
    return [
      { name: 'Browse Stores', href: '/stores', icon: Store, color: 'bg-blue-500' },
      { name: 'My Ratings', href: '/stores', icon: Star, color: 'bg-yellow-500' },
      { name: 'View Profile', href: '/profile', icon: Users, color: 'bg-green-500' },
    ];
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{getWelcomeMessage()}</h1>
        <p className="mt-1 text-sm text-gray-600">
          Hello {user?.name}, here's what you can do today.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {getQuickActions().map((action) => {
          const Icon = action.icon;
          return (
            <a
              key={action.name}
              href={action.href}
              className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary-500 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div>
                <span className={`rounded-lg inline-flex p-3 ${action.color} text-white`}>
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-medium">
                  <span className="absolute inset-0" aria-hidden="true" />
                  {action.name}
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Click to access {action.name.toLowerCase()}
                </p>
              </div>
              <span
                className="pointer-events-none absolute top-6 right-6 text-gray-300 group-hover:text-gray-400"
                aria-hidden="true"
              >
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                </svg>
              </span>
            </a>
          );
        })}
      </div>

      {/* User Info Card */}
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Your Profile Information
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Name</dt>
              <dd className="mt-1 text-sm text-gray-900">{user?.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Role</dt>
              <dd className="mt-1 text-sm text-gray-900">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                  {user?.role?.replace('_', ' ')}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Address</dt>
              <dd className="mt-1 text-sm text-gray-900">{user?.address}</dd>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
