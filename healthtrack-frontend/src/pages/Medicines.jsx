import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHealthStore } from '@/store';
import { FiPlus } from 'react-icons/fi';
import {
  MedicineForm,
  MedicineList,
  MedicineFilter,
} from '@/components/medicine';
import InteractionWarningList from '@/components/medicine/InteractionWarningList';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import { getActiveInteractions } from '@/api/medicines.api';
import toast from 'react-hot-toast';

const Medicines = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const action = searchParams.get('action');

  const {
    medicines,
    currentMedicine,
    fetchMedicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    markMedicineTaken,
    setCurrentMedicine,
    isLoading,
    isSubmitting,
  } = useHealthStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [activeInteractions, setActiveInteractions] = useState([]);

  // Re-audit pairwise interactions whenever the medicine list changes.
  const refreshInteractions = async () => {
    try {
      const response = await getActiveInteractions();
      setActiveInteractions(response.data || []);
    } catch (error) {
      // silent — list still works without the banner
    }
  };

  useEffect(() => {
    fetchMedicines();
    refreshInteractions();
  }, [fetchMedicines]);

  useEffect(() => {
    if (action === 'add') {
      setIsModalOpen(true);
      setCurrentMedicine(null);
    }
  }, [action, setCurrentMedicine]);

  const handleOpenModal = (medicine = null) => {
    setCurrentMedicine(medicine);
    setIsModalOpen(true);
    if (!medicine) {
      setSearchParams({ action: 'add' });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentMedicine(null);
    setSearchParams({});
  };

  const handleSubmit = async (data) => {
    try {
      if (currentMedicine) {
        await updateMedicine(currentMedicine._id, data);
      } else {
        await addMedicine(data);
      }
      handleCloseModal();
      await fetchMedicines();
      refreshInteractions();
    } catch (error) {
      console.error('Error saving medicine:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMedicine(id);
      refreshInteractions();
    } catch (error) {
      console.error('Error deleting medicine:', error);
    }
  };

  const handleMarkTaken = async (id) => {
    try {
      await markMedicineTaken(id);
    } catch (error) {
      console.error('Error marking medicine as taken:', error);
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

  // Filter medicines
  const filteredMedicines = medicines.filter((medicine) => {
    // Search filter
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        medicine.name.toLowerCase().includes(searchLower) ||
        medicine.dosage.toLowerCase().includes(searchLower) ||
        medicine.instructions?.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }

    // Status filter
    if (filters.isActive !== undefined) {
      if (medicine.isActive !== filters.isActive) return false;
    }

    // Frequency filter
    if (filters.frequency) {
      if (medicine.frequency !== filters.frequency) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Medicines
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your medications and reminders
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <FiPlus className="w-5 h-5 mr-2" />
          Add Medicine
        </button>
      </div>

      {/* Active interaction warnings — pairwise audit of currently-active meds */}
      {activeInteractions.length > 0 && (
        <div className="card border border-warning-200">
          <InteractionWarningList
            title={`${activeInteractions.length} possible interaction${
              activeInteractions.length === 1 ? '' : 's'
            } in your active medicines`}
            warnings={activeInteractions}
            describePair={(w) => `${w.ingredientA} ↔ ${w.ingredientB}`}
          />
        </div>
      )}

      {/* Filters */}
      <MedicineFilter
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Search */}
      <SearchBar
        value={searchQuery}
        onChange={handleSearch}
        onClear={handleClearSearch}
        placeholder="Search medicines..."
      />

      {/* Medicines List */}
      <MedicineList
        medicines={filteredMedicines}
        onEdit={handleOpenModal}
        onDelete={handleDelete}
        onMarkTaken={handleMarkTaken}
        loading={isLoading}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={currentMedicine ? 'Edit Medicine' : 'Add Medicine'}
        size="lg"
      >
        <MedicineForm
          initialData={currentMedicine}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default Medicines;