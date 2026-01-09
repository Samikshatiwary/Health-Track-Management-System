import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHealthStore } from '@/store';
import { FiPlus, FiCalendar as FiCalendarIcon, FiList } from 'react-icons/fi';
import {
  AppointmentForm,
  AppointmentList,
  Calendar,
  AppointmentFilter,
} from '@/components/appointment';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import toast from 'react-hot-toast';

const Appointments = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const action = searchParams.get('action');

  const {
    appointments,
    currentAppointment,
    fetchAppointments,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    deleteAppointment,
    setCurrentAppointment,
    isLoading,
    isSubmitting,
  } = useHealthStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (action === 'add') {
      setIsModalOpen(true);
      setCurrentAppointment(null);
    }
  }, [action, setCurrentAppointment]);

  const handleOpenModal = (appointment = null) => {
    setCurrentAppointment(appointment);
    setIsModalOpen(true);
    if (!appointment) {
      setSearchParams({ action: 'add' });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentAppointment(null);
    setSearchParams({});
  };

  const handleSubmit = async (data) => {
    try {
      if (currentAppointment) {
        await updateAppointment(currentAppointment._id, data);
      } else {
        await createAppointment(data);
      }
      handleCloseModal();
      fetchAppointments();
    } catch (error) {
      console.error('Error saving appointment:', error);
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelAppointment(id);
      fetchAppointments();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAppointment(id);
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const handleDateSelect = (date, dayAppointments) => {
    if (dayAppointments && dayAppointments.length > 0) {
      toast.success(`${dayAppointments.length} appointment(s) on this date`);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const handleClearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  // Filter appointments
  const filteredAppointments = appointments.filter((appointment) => {
    // Search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        appointment.doctorName.toLowerCase().includes(searchLower) ||
        appointment.specialty.toLowerCase().includes(searchLower) ||
        appointment.reason.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Status filter
    if (filters.status) {
      if (appointment.status !== filters.status) return false;
    }

    // Type filter
    if (filters.type) {
      if (appointment.type !== filters.type) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Appointments
          </h1>
          <p className="text-gray-600 mt-1">
            Schedule and manage your doctor appointments
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiList className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-3 py-2 rounded-lg transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiCalendarIcon className="w-5 h-5" />
            </button>
          </div>
          <button onClick={() => handleOpenModal()} className="btn btn-primary">
            <FiPlus className="w-5 h-5 mr-2" />
            Book Appointment
          </button>
        </div>
      </div>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <Calendar
          appointments={appointments}
          onDateSelect={handleDateSelect}
        />
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <>
          {/* Filters */}
          <AppointmentFilter
            filters={filters}
            onFilterChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />

          {/* Search */}
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            onClear={handleClearSearch}
            placeholder="Search appointments..."
          />

          {/* Appointments List */}
          <AppointmentList
            appointments={filteredAppointments}
            onEdit={handleOpenModal}
            onCancel={handleCancel}
            onDelete={handleDelete}
            loading={isLoading}
          />
        </>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={currentAppointment ? 'Edit Appointment' : 'Book Appointment'}
        size="lg"
      >
        <AppointmentForm
          initialData={currentAppointment}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default Appointments;