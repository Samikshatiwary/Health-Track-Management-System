import React, { useState } from 'react';
import { FiEdit, FiTrash2, FiClock, FiCalendar, FiUser } from 'react-icons/fi';
import { formatDate } from '@/utils/formatters';
import { ConfirmModal } from '../common/Modal';
import EmptyState from '../common/EmptyState';
import { SkeletonList } from '../common/Loader';
import MedicineCard from './MedicineCard';

const MedicineList = ({
  medicines,
  onEdit,
  onDelete,
  onToggleActive,
  loading = false,
  showActiveOnly = false,
}) => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    medicineId: null,
    medicineName: '',
  });

  const handleDeleteClick = (medicine) => {
    setDeleteModal({
      isOpen: true,
      medicineId: medicine._id,
      medicineName: medicine.name,
    });
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.medicineId) {
      await onDelete(deleteModal.medicineId);
      setDeleteModal({ isOpen: false, medicineId: null, medicineName: '' });
    }
  };

  if (loading) {
    return <SkeletonList count={5} />;
  }

  if (!medicines || medicines.length === 0) {
    return (
      <EmptyState
        icon={FiClock}
        title={showActiveOnly ? 'No active medicines' : 'No medicines found'}
        description="Start by adding your first medicine with reminders"
        actionLabel="Add Medicine"
        onAction={() => (window.location.href = '/medicines?action=add')}
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {medicines.map((medicine) => (
          <MedicineCard
            key={medicine._id}
            medicine={medicine}
            onEdit={onEdit}
            onDelete={handleDeleteClick}
            onToggleActive={onToggleActive}
          />
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() =>
          setDeleteModal({ isOpen: false, medicineId: null, medicineName: '' })
        }
        onConfirm={handleDeleteConfirm}
        title="Delete Medicine"
        message={`Are you sure you want to delete "${deleteModal.medicineName}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};

export default MedicineList;