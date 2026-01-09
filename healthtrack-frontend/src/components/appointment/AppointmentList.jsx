import React, { useState } from 'react';
import { FiCalendar, FiEdit, FiTrash2, FiXCircle } from 'react-icons/fi';
import { ConfirmModal } from '../common/Modal';
import EmptyState from '../common/EmptyState';
import { SkeletonList } from '../common/Loader';
import AppointmentCard from './AppointmentCard';

const AppointmentList = ({
  appointments,
  onEdit,
  onDelete,
  onCancel,
  loading = false,
}) => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    appointmentId: null,
    doctorName: '',
  });

  const [cancelModal, setCancelModal] = useState({
    isOpen: false,
    appointmentId: null,
    doctorName: '',
  });

  const handleDeleteClick = (appointment) => {
    setDeleteModal({
      isOpen: true,
      appointmentId: appointment._id,
      doctorName: appointment.doctorName,
    });
  };

  const handleCancelClick = (appointment) => {
    setCancelModal({
      isOpen: true,
      appointmentId: appointment._id,
      doctorName: appointment.doctorName,
    });
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.appointmentId) {
      await onDelete(deleteModal.appointmentId);
      setDeleteModal({ isOpen: false, appointmentId: null, doctorName: '' });
    }
  };

  const handleCancelConfirm = async () => {
    if (cancelModal.appointmentId) {
      await onCancel(cancelModal.appointmentId);
      setCancelModal({ isOpen: false, appointmentId: null, doctorName: '' });
    }
  };

  if (loading) {
    return <SkeletonList count={5} />;
  }

  if (!appointments || appointments.length === 0) {
    return (
      <EmptyState
        icon={FiCalendar}
        title="No appointments found"
        description="Book your first appointment with a doctor"
        actionLabel="Book Appointment"
        onAction={() => (window.location.href = '/appointments?action=add')}
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointment={appointment}
            onEdit={onEdit}
            onDelete={handleDeleteClick}
            onCancel={handleCancelClick}
          />
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() =>
          setDeleteModal({ isOpen: false, appointmentId: null, doctorName: '' })
        }
        onConfirm={handleDeleteConfirm}
        title="Delete Appointment"
        message={`Are you sure you want to delete the appointment with ${deleteModal.doctorName}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      {/* Cancel Confirmation Modal */}
      <ConfirmModal
        isOpen={cancelModal.isOpen}
        onClose={() =>
          setCancelModal({ isOpen: false, appointmentId: null, doctorName: '' })
        }
        onConfirm={handleCancelConfirm}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel the appointment with ${cancelModal.doctorName}? A cancellation email will be sent.`}
        confirmText="Cancel Appointment"
        variant="warning"
      />
    </>
  );
};

export default AppointmentList;