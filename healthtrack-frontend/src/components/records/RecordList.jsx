import React, { useState } from 'react';
import { FiFolder } from 'react-icons/fi';
import { ConfirmModal } from '../common/Modal';
import EmptyState from '../common/EmptyState';
import { SkeletonList } from '../common/Loader';
import RecordCard from './RecordCard';

const RecordList = ({
  records,
  onEdit,
  onDelete,
  onViewFile,
  loading = false,
  showActions = true,
}) => {
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    recordId: null,
  });

  const handleDeleteClick = (recordId) => {
    setDeleteModal({ isOpen: true, recordId });
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.recordId) {
      await onDelete(deleteModal.recordId);
      setDeleteModal({ isOpen: false, recordId: null });
    }
  };

  if (loading) {
    return <SkeletonList count={5} />;
  }

  if (!records || records.length === 0) {
    return (
      <EmptyState
        icon={FiFolder}
        title="No health records found"
        description="Start organizing your medical documents"
        actionLabel="Add Health Record"
        onAction={() => (window.location.href = '/health-records?action=add')}
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {records.map((record) => (
          <RecordCard
            key={record._id}
            record={record}
            onEdit={onEdit}
            onDelete={handleDeleteClick}
            onViewFile={onViewFile}
            showActions={showActions}
          />
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, recordId: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Health Record"
        message="Are you sure you want to delete this health record? All associated files will also be deleted. This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};

export default RecordList;