import React, { useEffect, useState } from 'react';
import { useAuthStore, useHealthStore } from '@/store';
import { 
  FiActivity, 
  FiHeart, 
  FiPackage, 
  FiCalendar 
} from 'react-icons/fi';
import {
  StatsCard,
  HealthChart,
  QuickActions,
  UpcomingAppointments,
  TodaysMedicines,
  HealthSummary,
} from '@/components/dashboard';
import Loader from '@/components/common/Loader';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuthStore();
  const {
    healthMetrics,
    healthStats,
    todaysMedicines,
    upcomingAppointments,
    fetchHealthMetrics,
    fetchHealthStats,
    fetchTodaysMedicines,
    fetchUpcomingAppointments,
    markMedicineTaken,
    isLoading,
  } = useHealthStore();

  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoadingData(true);
        await Promise.all([
          fetchHealthMetrics({ limit: 30 }),
          fetchHealthStats(30),
          fetchTodaysMedicines(),
          fetchUpcomingAppointments(),
        ]);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoadingData(false);
      }
    };

    fetchDashboardData();
  }, [
    fetchHealthMetrics,
    fetchHealthStats,
    fetchTodaysMedicines,
    fetchUpcomingAppointments,
  ]);

  const handleMarkMedicineTaken = async (medicineId) => {
    try {
      await markMedicineTaken(medicineId);
      toast.success('Medicine marked as taken!');
    } catch (error) {
      toast.error('Failed to mark medicine as taken');
    }
  };

  // Prepare chart data
  const chartData = healthMetrics
    .slice(0, 7)
    .reverse()
    .map((metric) => ({
      date: metric.date,
      weight: metric.weight?.value || null,
      heartRate: metric.heartRate?.value || null,
    }))
    .filter((item) => item.weight !== null || item.heartRate !== null);

  // Get latest metric for summary
  const latestMetric = healthMetrics[0] || null;

  if (loadingData) {
    return <Loader fullScreen message="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-heading font-bold mb-2">
          Welcome back, {user?.name || 'User'}! 
        </h1>
        <p className="text-primary-100">
          Here's your health overview for today
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Health Records"
          value={healthStats?.totalRecords || 0}
          icon={FiActivity}
          color="primary"
          loading={isLoading}
        />
        <StatsCard
          title="Avg Heart Rate"
          value={healthStats?.averages?.heartRate || '--'}
          suffix="bpm"
          icon={FiHeart}
          color="danger"
          loading={isLoading}
        />
        <StatsCard
          title="Active Medicines"
          value={todaysMedicines?.length || 0}
          icon={FiPackage}
          color="success"
          loading={isLoading}
        />
        <StatsCard
          title="Upcoming Appointments"
          value={upcomingAppointments?.length || 0}
          icon={FiCalendar}
          color="warning"
          loading={isLoading}
        />
      </div>

      {/* Health Summary */}
      <HealthSummary latestMetrics={latestMetric} loading={isLoading} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Medicines */}
        <TodaysMedicines
          medicines={todaysMedicines}
          onMarkTaken={handleMarkMedicineTaken}
          loading={isLoading}
        />

        {/* Upcoming Appointments */}
        <UpcomingAppointments
          appointments={upcomingAppointments}
          loading={isLoading}
        />
      </div>

      {/* Health Chart */}
      {chartData.length > 0 && (
        <HealthChart
          data={chartData}
          type="line"
          dataKeys={['weight', 'heartRate']}
          title="Health Trends (Last 7 Days)"
          loading={isLoading}
        />
      )}
    </div>
  );
};

export default Dashboard;