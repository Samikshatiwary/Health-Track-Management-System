import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { profileSchema } from '@/utils/validators';
import { useAuthStore } from '@/store';
import { updateProfile } from '@/api/auth.api';
import { BLOOD_GROUPS, GENDER_OPTIONS } from '@/utils/constants';
import { 
  FiUser, 
  FiMail, 
  FiPhone, 
  FiCalendar,
  FiActivity,
  FiSave 
} from 'react-icons/fi';
import { Spinner } from '@/components/common/Loader';
import { getInitials } from '@/utils/formatters';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      dateOfBirth: user?.dateOfBirth
        ? new Date(user.dateOfBirth).toISOString().split('T')[0]
        : '',
      gender: user?.gender || '',
      bloodGroup: user?.bloodGroup || '',
      height: user?.height || '',
      emergencyContact: {
        name: user?.emergencyContact?.name || '',
        phone: user?.emergencyContact?.phone || '',
        relationship: user?.emergencyContact?.relationship || '',
      },
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await updateProfile(data);
      updateUser(response.data);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
      console.error('Error updating profile:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-bold text-gray-900">
          My Profile
        </h1>
        <p className="text-gray-600 mt-1">
          Manage your personal information and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="card text-center">
            <div className="w-24 h-24 bg-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {user ? getInitials(user.name) : 'U'}
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              {user?.name}
            </h2>
            <p className="text-gray-600 mb-4">{user?.email}</p>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center justify-center gap-2">
                <FiCalendar className="w-4 h-4" />
                <span>
                  Joined{' '}
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'Recently'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="card space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Personal Information
            </h3>

            {/* Name */}
            <div>
              <label className="label">Full Name *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiUser className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  {...register('name')}
                  className={`input pl-10 ${errors.name ? 'input-error' : ''}`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-danger-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input pl-10 bg-gray-50 cursor-not-allowed"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Email cannot be changed
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiPhone className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="+1 (555) 000-0000"
                  className={`input pl-10 ${errors.phone ? 'input-error' : ''}`}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-sm text-danger-600">
                  {errors.phone.message}
                </p>
              )}
            </div>

            {/* Date of Birth, Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Date of Birth</label>
                <input
                  type="date"
                  {...register('dateOfBirth')}
                  max={new Date().toISOString().split('T')[0]}
                  className={`input ${errors.dateOfBirth ? 'input-error' : ''}`}
                />
                {errors.dateOfBirth && (
                  <p className="mt-1 text-sm text-danger-600">
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Gender</label>
                <select
                  {...register('gender')}
                  className={`input ${errors.gender ? 'input-error' : ''}`}
                >
                  <option value="">Select gender</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.gender && (
                  <p className="mt-1 text-sm text-danger-600">
                    {errors.gender.message}
                  </p>
                )}
              </div>
            </div>

            {/* Blood Group, Height */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Blood Group</label>
                <select
                  {...register('bloodGroup')}
                  className={`input ${errors.bloodGroup ? 'input-error' : ''}`}
                >
                  <option value="">Select blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                {errors.bloodGroup && (
                  <p className="mt-1 text-sm text-danger-600">
                    {errors.bloodGroup.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Height (cm)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiActivity className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="number"
                    {...register('height')}
                    placeholder="175"
                    className={`input pl-10 ${errors.height ? 'input-error' : ''}`}
                  />
                </div>
                {errors.height && (
                  <p className="mt-1 text-sm text-danger-600">
                    {errors.height.message}
                  </p>
                )}
              </div>
            </div>

            {/* Emergency Contact Section */}
            <div className="pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Emergency Contact
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="label">Contact Name</label>
                  <input
                    type="text"
                    {...register('emergencyContact.name')}
                    placeholder="John Doe"
                    className="input"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label">Contact Phone</label>
                    <input
                      type="tel"
                      {...register('emergencyContact.phone')}
                      placeholder="+1 (555) 000-0000"
                      className="input"
                    />
                  </div>

                  <div>
                    <label className="label">Relationship</label>
                    <input
                      type="text"
                      {...register('emergencyContact.relationship')}
                      placeholder="e.g., Spouse, Parent, Sibling"
                      className="input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end pt-4 border-t border-gray-200">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;