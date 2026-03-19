import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  fetchPlantsStart, 
  fetchPlantsSuccess, 
  fetchPlantsFailure 
} from '../store/slices/plantSlice';
import { 
  fetchMaintenanceStart, 
  fetchMaintenanceSuccess, 
  fetchMaintenanceFailure 
} from '../store/slices/maintenanceSlice';
import { 
  fetchAlertsStart, 
  fetchAlertsSuccess, 
  fetchAlertsFailure 
} from '../store/slices/alertSlice';
import { plantService } from '../services/plantService';
import { maintenanceService } from '../services/maintenanceService';
import { alertService } from '../services/alertService';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { plants, loading: plantsLoading } = useSelector(state => state.plants);
  const { maintenance, loading: maintenanceLoading } = useSelector(state => state.maintenance);
  const { alerts, loading: alertsLoading } = useSelector(state => state.alerts);

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPlants: 0,
    activeAlerts: 0,
    totalMaintenance: 0,
    operationalPlants: 0,
    completedMaintenance: 0,
    scheduledMaintenance: 0
  });

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch plants, maintenance, and alerts in parallel
        const [plantsResponse, maintenanceResponse, alertsResponse] = await Promise.all([
          plantService.getPlants({ limit: 100 }),
          maintenanceService.getMaintenanceRecords({ limit: 100 }),
          alertService.getAlerts({ limit: 100, show_resolved: 'false' })
        ]);

        // Update Redux store with fetched data using detailed slices
        dispatch(fetchPlantsSuccess(plantsResponse));
        dispatch(fetchMaintenanceSuccess(maintenanceResponse));
        dispatch(fetchAlertsSuccess(alertsResponse));

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        dispatch(fetchPlantsFailure(error.message));
        dispatch(fetchMaintenanceFailure(error.message));
        dispatch(fetchAlertsFailure(error.message));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [dispatch]);

  // Calculate statistics whenever data changes
  useEffect(() => {
    if (plants && maintenance && alerts) {
      const totalPlants = plants.length;
      const activeAlerts = alerts.filter(alert => 
        alert.status === 'active' || alert.status === 'acknowledged'
      ).length;
      const totalMaintenance = maintenance.length;
      const operationalPlants = plants.filter(plant => 
        plant.operational?.status === 'operational'
      ).length;
      const completedMaintenance = maintenance.filter(maint => 
        maint.status === 'completed'
      ).length;
      const scheduledMaintenance = maintenance.filter(maint => 
        maint.status === 'scheduled'
      ).length;

      setStats({
        totalPlants,
        activeAlerts,
        totalMaintenance,
        operationalPlants,
        completedMaintenance,
        scheduledMaintenance
      });
    }
  }, [plants, maintenance, alerts]);

  // Get severity badge color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-orange-100 text-orange-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status badge color for maintenance
  const getMaintenanceStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'on_hold': return 'bg-purple-100 text-purple-800';
      case 'pending_approval': return 'bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get priority badge color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter maintenance by status for different sections
  const scheduledMaintenance = maintenance.filter(m => m.status === 'scheduled');
  const inProgressMaintenance = maintenance.filter(m => m.status === 'in_progress');
  const completedMaintenance = maintenance.filter(m => m.status === 'completed');
  const otherMaintenance = maintenance.filter(m => 
    !['scheduled', 'in_progress', 'completed'].includes(m.status)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back, {user?.profile?.first_name || user?.username}! 
            Here's an overview of your solar plants.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Plants Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Plants</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalPlants}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Operational Plants Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Operational Plants</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.operationalPlants}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Active Alerts Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Active Alerts</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.activeAlerts}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Total Maintenance Card */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Maintenance</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalMaintenance}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Scheduled Maintenance</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.scheduledMaintenance}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Completed Maintenance</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.completedMaintenance}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">In Progress</dt>
                    <dd className="text-lg font-medium text-gray-900">{inProgressMaintenance.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Recent Alerts Section */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Recent Alerts</h3>
                <Link to="/alerts" className="text-sm text-green-600 hover:text-green-500">
                  View all
                </Link>
              </div>
            </div>
            <div className="divide-y divide-gray-200">
              {alerts.length > 0 ? (
                alerts.slice(0, 5).map((alert) => (
                  <div key={alert._id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{alert.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{alert.description}</p>
                        <div className="mt-2 flex items-center space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </span>
                          <span className="text-xs text-gray-500">
                            {alert.plant_id} • {new Date(alert.triggered_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          alert.status === 'active' ? 'bg-red-100 text-red-800' :
                          alert.status === 'acknowledged' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {alert.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No alerts</h3>
                  <p className="mt-1 text-sm text-gray-500">All systems are running smoothly.</p>
                </div>
              )}
            </div>
          </div>

          {/* Maintenance Overview Section */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Maintenance Overview</h3>
                <Link to="/maintenance" className="text-sm text-green-600 hover:text-green-500">
                  View all
                </Link>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{completedMaintenance.length}</div>
                  <div className="text-sm text-green-800">Completed</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">{scheduledMaintenance.length}</div>
                  <div className="text-sm text-yellow-800">Scheduled</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{inProgressMaintenance.length}</div>
                  <div className="text-sm text-blue-800">In Progress</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">{otherMaintenance.length}</div>
                  <div className="text-sm text-gray-800">Other</div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Latest Maintenance Activities</h4>
                {maintenance.slice(0, 3).map((maint) => (
                  <div key={maint._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{maint.title}</p>
                      <p className="text-xs text-gray-500">{maint.equipment_type}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMaintenanceStatusColor(maint.status)}`}>
                      {maint.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Maintenance Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Scheduled Maintenance */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Scheduled Maintenance</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {scheduledMaintenance.length > 0 ? (
                scheduledMaintenance.slice(0, 5).map((maint) => (
                  <div key={maint._id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{maint.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{maint.equipment_type} • {maint.plant_id}</p>
                        <div className="mt-2 flex items-center space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(maint.priority)}`}>
                            {maint.priority}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(maint.scheduled_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No scheduled maintenance</h3>
                </div>
              )}
            </div>
          </div>

          {/* In Progress Maintenance */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">In Progress Maintenance</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {inProgressMaintenance.length > 0 ? (
                inProgressMaintenance.slice(0, 5).map((maint) => (
                  <div key={maint._id} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{maint.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{maint.equipment_type} • {maint.plant_id}</p>
                        <div className="mt-2 flex items-center space-x-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(maint.priority)}`}>
                            {maint.priority}
                          </span>
                          <span className="text-xs text-gray-500">
                            Started: {new Date(maint.scheduled_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No maintenance in progress</h3>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Plants Section */}
<div className="bg-white shadow rounded-lg">
  <div className="px-6 py-4 border-b border-gray-200">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-medium text-gray-900">Solar Plants</h3>
      <Link to="/plants" className="text-sm text-green-600 hover:text-green-500">
        View all
      </Link>
    </div>
  </div>
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
    {plants.length > 0 ? (
      plants.map((plant) => (
        <div key={plant._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900">{plant.name}</h4>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              plant.operational?.status === 'operational' ? 'bg-green-100 text-green-800' :
              plant.operational?.status === 'maintenance' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {plant.operational?.status || 'Unknown'}
            </span>
          </div>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Capacity:</span>
              <span className="font-medium">{plant.specifications?.capacity} kW</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Location:</span>
              <span className="font-medium">{plant.location?.city}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Performance:</span>
              <span className="font-medium">{plant.operational?.performance_ratio || 'N/A'}%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Code:</span>
              <span className="font-medium text-blue-600">{plant.code}</span>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <Link
              to={`/plants/${plant._id}`}
              className="bg-green-600 text-white text-center py-2 px-4 rounded-md hover:bg-green-700 transition-colors text-sm"
            >
              View Details
            </Link>
            
            {/* Show both monitoring options for all plants */}
            <div className="grid grid-cols-1 gap-2">
             <Link
                to={
                  plant.code === "SP50KW"
                    ? `/plants/${plant._id}/monitoring`
                    : plant.code === "DIY5V"
                    ? `/plants/${plant._id}/diy5v-monitoring`
                    : `/plants/${plant._id}/digital-twin`
                }
                className="bg-blue-600 text-white text-center py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                View Digital Twin
              </Link>


            

            </div>
          </div>
          
          {/* Plant type indicator */}
          <div className="mt-3 flex justify-center">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              {plant.code === 'SP50KW' ? '🏭 Commercial Plant' : 
               plant.code === 'DIY5V' ? '🔧 DIY Plant' : '🌱 General Plant'}
            </span>
          </div>
        </div>
      ))
    ) : (
      <div className="col-span-3 py-12 text-center">
        <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <h3 className="mt-4 text-lg font-medium text-gray-900">No plants found</h3>
        <p className="mt-2 text-gray-500">Plants will appear here once they are added to the system.</p>
      </div>
    )}
  </div>
</div>
      </div>
    </div>
  );
};

export default Dashboard;