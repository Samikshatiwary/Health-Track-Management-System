import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useHealthStore } from '@/store';
import { FiPlus } from 'react-icons/fi';
import {
  HealthMetricForm,
  HealthMetricList,
  BMICalculator,
  HealthStats,
} from '@/components/health';
import { HealthChart } from '@/components/dashboard';
import Modal from '@/components/common/Modal';
import SearchBar from '@/components/common/SearchBar';
import toast from 'react-hot-toast';

const HealthMetrics = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const action = searchParams.get('action');

  const {
    healthMetrics,
    healthStats,
    currentMetric,
    fetchHealthMetrics,
    addHealthMetric,
    updateHealthMetric,
    deleteHealthMetric,
    fetchHealthStats,
    setCurrentMetric,
    isLoading,
    isSubmitting,
  } = useHealthStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch data on component mount
  useEffect(() => {
    fetchHealthMetrics();
    fetchHealthStats(30);
  }, [fetchHealthMetrics, fetchHealthStats]);

  // Handle URL action parameter
  useEffect(() => {
    if (action === 'add') {
      setIsModalOpen(true);
      setCurrentMetric(null);
    }
  }, [action, setCurrentMetric]);

  // Open modal for add or edit
  const handleOpenModal = (metric = null) => {
    setCurrentMetric(metric);
    setIsModalOpen(true);
    if (!metric) {
      setSearchParams({ action: 'add' });
    }
  };

  // Close modal and reset state
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentMetric(null);
    setSearchParams({});
  };

  // Submit handler for add/edit
  const handleSubmit = async (data) => {
    try {
      if (currentMetric) {
        await updateHealthMetric(currentMetric._id, data);
        toast.success('Health metric updated successfully!');
      } else {
        await addHealthMetric(data);
        toast.success('Health metric added successfully!');
      }
      handleCloseModal();
      fetchHealthMetrics();
      fetchHealthStats(30);
    } catch (error) {
      console.error('Error saving health metric:', error);
      toast.error('Failed to save health metric');
    }
  };

  // Delete handler
  const handleDelete = async (id) => {
    try {
      await deleteHealthMetric(id);
      toast.success('Health metric deleted successfully!');
      fetchHealthStats(30);
    } catch (error) {
      console.error('Error deleting health metric:', error);
      toast.error('Failed to delete health metric');
    }
  };

  // Search handler
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // Clear search handler
  const handleClearSearch = () => {
    setSearchQuery('');
  };

  // Filter metrics based on search query
  const filteredMetrics = healthMetrics.filter((metric) => {
    if (!searchQuery) return true;
    
    const searchLower = searchQuery.toLowerCase();
    
    // Search in notes
    if (metric.notes?.toLowerCase().includes(searchLower)) return true;
    
    // Search in date
    const dateStr = new Date(metric.date).toLocaleDateString();
    if (dateStr.toLowerCase().includes(searchLower)) return true;
    
    return false;
  });

  // Prepare chart data (last 30 records, reversed for chronological order)
  const chartData = healthMetrics
    .slice(0, 30)
    .reverse()
    .map((metric) => ({
      date: metric.date,
      weight: metric.weight?.value || null,
      heartRate: metric.heartRate?.value || null,
    }))
    .filter((item) => item.weight !== null || item.heartRate !== null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Health Metrics
          </h1>
          <p className="text-gray-600 mt-1">
            Track and monitor your health vitals
          </p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="btn btn-primary"
        >
          <FiPlus className="w-5 h-5 mr-2" />
          Add Metric
        </button>
      </div>

      {/* Stats Cards */}
      <HealthStats stats={healthStats} loading={isLoading} />

      {/* BMI Calculator & Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BMI Calculator */}
        <BMICalculator />

        {/* Health Trends Chart */}
        {chartData.length > 0 && (
          <HealthChart
            data={chartData}
            type="line"
            dataKeys={['weight', 'heartRate']}
            title="30-Day Health Trends"
            loading={isLoading}
          />
        )}
      </div>

      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        onChange={handleSearch}
        onClear={handleClearSearch}
        placeholder="Search health metrics by date or notes..."
        className="max-w-md"
      />

      {/* Metrics List */}
      <HealthMetricList
        metrics={filteredMetrics}
        onEdit={handleOpenModal}
        onDelete={handleDelete}
        loading={isLoading}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={currentMetric ? 'Edit Health Metric' : 'Add Health Metric'}
        size="lg"
      >
        <HealthMetricForm
          initialData={currentMetric}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default HealthMetrics;