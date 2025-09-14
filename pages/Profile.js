import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Save, User } from 'lucide-react';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors }
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      address: user?.address || ''
    }
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword
  } = useForm();

  const onProfileUpdate = async (data) => {
    setLoading(true);
    try {
      const response = await usersAPI.updateProfile(data);
      updateUser(response.data.user);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordUpdate = async (data) => {
    setPasswordLoading(true);
    try {
      await usersAPI.updatePassword(data);
      resetPassword();
      toast.success('Password updated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your account information and security settings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Information */}
        <div className="card">
          <div className="flex items-center mb-6">
            <User className="h-6 w-6 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
          </div>

          <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="space-y-4">
            <div>
              <label htmlFor="name" className="form-label">
                Full Name
              </label>
              <input
                {...registerProfile('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 20,
                    message: 'Name must be at least 20 characters'
                  },
                  maxLength: {
                    value: 60,
                    message: 'Name must not exceed 60 characters'
                  }
                })}
                type="text"
                className={`input ${profileErrors.name ? 'input-error' : ''}`}
                placeholder="Enter your full name"
              />
              {profileErrors.name && (
                <p className="error-message">{profileErrors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                Email cannot be changed. Contact admin if needed.
              </p>
            </div>

            <div>
              <label htmlFor="address" className="form-label">
                Address
              </label>
              <textarea
                {...registerProfile('address', {
                  required: 'Address is required',
                  maxLength: {
                    value: 400,
                    message: 'Address must not exceed 400 characters'
                  }
                })}
                rows={3}
                className={`input ${profileErrors.address ? 'input-error' : ''}`}
                placeholder="Enter your address"
              />
              {profileErrors.address && (
                <p className="error-message">{profileErrors.address.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">Role</label>
              <div className="inline-flex items-center px-3 py-2 rounded-lg bg-primary-100 text-primary-800 text-sm font-medium">
                {user?.role?.replace('_', ' ')}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Change */}
        <div className="card">
          <div className="flex items-center mb-6">
            <Eye className="h-6 w-6 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordSubmit(onPasswordUpdate)} className="space-y-4">
            <div>
              <label htmlFor="currentPassword" className="form-label">
                Current Password
              </label>
              <div className="relative">
                <input
                  {...registerPassword('currentPassword', {
                    required: 'Current password is required'
                  })}
                  type={showCurrentPassword ? 'text' : 'password'}
                  className={`input ${passwordErrors.currentPassword ? 'input-error' : ''} pr-10`}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {passwordErrors.currentPassword && (
                <p className="error-message">{passwordErrors.currentPassword.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="newPassword" className="form-label">
                New Password
              </label>
              <div className="relative">
                <input
                  {...registerPassword('newPassword', {
                    required: 'New password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters'
                    },
                    maxLength: {
                      value: 16,
                      message: 'Password must not exceed 16 characters'
                    },
                    pattern: {
                      value: /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).*$/,
                      message: 'Password must contain at least one uppercase letter and one special character'
                    }
                  })}
                  type={showNewPassword ? 'text' : 'password'}
                  className={`input ${passwordErrors.newPassword ? 'input-error' : ''} pr-10`}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {passwordErrors.newPassword && (
                <p className="error-message">{passwordErrors.newPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="btn btn-primary flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
