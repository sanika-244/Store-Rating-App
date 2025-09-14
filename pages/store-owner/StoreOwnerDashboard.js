import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Star, Users, TrendingUp, MessageSquare } from 'lucide-react';

const StoreOwnerDashboard = () => {
  const { user } = useAuth();
  const [storeData, setStoreData] = useState({
    averageRating: 0,
    totalRatings: 0,
    recentRatings: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      // This would typically fetch data specific to the store owner's store
      // For now, we'll simulate the data
      setStoreData({
        averageRating: 4.2,
        totalRatings: 47,
        recentRatings: [
          { id: 1, user: 'John Doe', rating: 5, comment: 'Great service!', date: '2024-01-15' },
          { id: 2, user: 'Jane Smith', rating: 4, comment: 'Good experience', date: '2024-01-14' },
          { id: 3, user: 'Bob Johnson', rating: 5, comment: 'Excellent!', date: '2024-01-13' },
        ]
      });
    } catch (error) {
      toast.error('Failed to fetch store data');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      name: 'Average Rating',
      value: storeData.averageRating,
      icon: Star,
      color: 'bg-yellow-500',
      change: '+0.3',
      changeType: 'positive'
    },
    {
      name: 'Total Ratings',
      value: storeData.totalRatings,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12',
      changeType: 'positive'
    },
    {
      name: 'This Month',
      value: '8',
      icon: TrendingUp,
      color: 'bg-green-500',
      change: '+3',
      changeType: 'positive'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Store Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Monitor your store's performance and customer feedback
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-500 truncate">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {stat.value}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center text-sm">
                  <span className={`font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-gray-500 ml-1">from last month</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Ratings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Ratings</h3>
          <div className="space-y-4">
            {storeData.recentRatings.map((rating) => (
              <div key={rating.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <Users className="h-4 w-4 text-primary-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {rating.user}
                    </p>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rating.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {rating.comment && (
                    <p className="text-sm text-gray-600 mt-1">{rating.comment}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">{rating.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <MessageSquare className="h-5 w-5 text-blue-500 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">View All Ratings</p>
                <p className="text-sm text-gray-500">See detailed feedback from customers</p>
              </div>
            </button>
            <button className="w-full flex items-center p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <TrendingUp className="h-5 w-5 text-green-500 mr-3" />
              <div className="text-left">
                <p className="font-medium text-gray-900">Analytics</p>
                <p className="text-sm text-gray-500">View detailed performance metrics</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
