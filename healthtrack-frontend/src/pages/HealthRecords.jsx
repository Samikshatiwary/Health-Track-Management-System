import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHealthStore } from '@/store';
import { FiPlus } from 'react-icons/fi';
import {
  RecordForm,
  RecordList,
  RecordFilters,
} from '@/components/records';
import Modal from '@/components/common/Modal';
import toast from 'react-hot-toast';

const HealthRecords = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const action = searchParams.get('action');

  const {
    healthRecords,
    currentRecord,
    fetchHealthRecords,
    createHealthRecord,
    updateHealthRecord,
    deleteHealthRecord,
    deleteHealthRecordFile,
    setCurrentRecord,
    isLoading,
    isSubmitting,
  } = useHealthStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});

  useEffect(() => {
    fetchHealthRecords();
  }, [fetchHealthRecords]);

  useEffect(() => {
    if (action === 'add') {
      setIsModalOpen(true);
      setCurrentRecord(null);
    }
  }, [action, setCurrentRecord]);

  const handleOpenModal = (record = null) => {
    setCurrentRecord(record);
    setIsModalOpen(true);
    if (!record) {
      setSearchParams({ action: 'add' });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentRecord(null);
    setSearchParams({});
  };

  const handleSubmit = async (data) => {
    try {
      if (currentRecord) {
        await updateHealthRecord(currentRecord._id, data);
      } else {
        await createHealthRecord(data);
      }
      handleCloseModal();
      fetchHealthRecords();
    } catch (error) {
      console.error('Error saving health record:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteHealthRecord(id);
    } catch (error) {
      console.error('Error deleting health record:', error);
    }
  };

  const handleDeleteFile = async (recordId, fileIndex) => {
    try {
      await deleteHealthRecordFile(recordId, fileIndex);
      fetchHealthRecords();
    } catch (error) {
      console.error('Error deleting file:', error);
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

  // Filter records
  const filteredRecords = healthRecords.filter((record) => {
    // Search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        record.title.toLowerCase().includes(searchLower) ||
        record.description?.toLowerCase().includes(searchLower) ||
        record.doctorName?.toLowerCase().includes(searchLower) ||
        record.facility?.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Type filter
    if (filters.type) {
      if (record.type !== filters.type) return false;
    }

    // Date range filter
    if (filters.startDate || filters.endDate) {
      const recordDate = new Date(record.date);
      if (filters.startDate && recordDate < new Date(filters.startDate)) {
        return false;
      }
      if (filters.endDate && recordDate > new Date(filters.endDate)) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Health Records
          </h1>
          <p className="text-gray-600 mt-1">
            Store and manage your medical documents securely
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <FiPlus className="w-5 h-5 mr-2" />
          Upload Record
        </button>
      </div>

      {/* Filters */}
      <RecordFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        onSearch={handleSearch}
        searchQuery={searchQuery}
      />

      {/* Records List */}
      <RecordList
        records={filteredRecords}
        onEdit={handleOpenModal}
        onDelete={handleDelete}
        onDeleteFile={handleDeleteFile}
        loading={isLoading}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={currentRecord ? 'Edit Health Record' : 'Upload Health Record'}
        size="lg"
      >
        <RecordForm
          initialData={currentRecord}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default HealthRecords;