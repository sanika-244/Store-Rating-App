import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Home, 
  Store, 
  User, 
  Settings, 
  Users, 
  Building2,
  BarChart3
} from 'lucide-react';

const Sidebar = () => {
  const { isAdmin, isStoreOwner, isUser } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, roles: ['admin', 'user', 'store_owner'] },
    { name: 'Stores', href: '/stores', icon: Store, roles: ['admin', 'user'] },
    { name: 'Profile', href: '/profile', icon: User, roles: ['admin', 'user', 'store_owner'] },
  ];

  const adminNavigation = [
    { name: 'Admin Dashboard', href: '/admin', icon: BarChart3 },
    { name: 'Manage Users', href: '/admin/users', icon: Users },
    { name: 'Manage Stores', href: '/admin/stores', icon: Building2 },
  ];

  const storeOwnerNavigation = [
    { name: 'Store Dashboard', href: '/store-owner', icon: BarChart3 },
  ];

  const getVisibleNavigation = () => {
    let visible = navigation.filter(item => 
      item.roles.some(role => {
        if (role === 'admin') return isAdmin();
        if (role === 'store_owner') return isStoreOwner();
        if (role === 'user') return isUser();
        return false;
      })
    );

    if (isAdmin()) {
      visible = [...visible, ...adminNavigation];
    }

    if (isStoreOwner()) {
      visible = [...visible, ...storeOwnerNavigation];
    }

    return visible;
  };

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
      <nav className="mt-8 px-4">
        <div className="space-y-2">
          {getVisibleNavigation().map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                {item.name}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
