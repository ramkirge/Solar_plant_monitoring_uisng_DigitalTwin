import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
import {
  fetchTechniciansStart,
  fetchTechniciansSuccess,
  fetchTechniciansFailure
} from '../store/slices/userSlice';
import { plantService } from '../services/plantService';
import { maintenanceService } from '../services/maintenanceService';
import { alertService } from '../services/alertService';
import { userService } from '../services/userService';
import PlantManagement from '../components/PlantManagement';
import MaintenanceManagement from '../components/MaintenanceManagement';
import AlertManagement from '../components/AlertManagement';

const Admin = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { plants, loading: plantsLoading } = useSelector(state => state.plants);
  const { maintenance, loading: maintenanceLoading } = useSelector(state => state.maintenance);
  const { alerts, loading: alertsLoading } = useSelector(state => state.alerts);
  const { technicians, loading: techniciansLoading } = useSelector(state => state.users);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPlants: 0,
    activeAlerts: 0,
    pendingMaintenance: 0,
    availableTechnicians: 0
  });

  // Fetch admin data
  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        
        // Fetch data needed for admin operations
        const [plantsResponse, maintenanceResponse, alertsResponse, techniciansResponse] = await Promise.all([
          plantService.getPlants(),
          maintenanceService.getMaintenanceRecords(),
          alertService.getAlerts(),
          userService.getTechnicians()
        ]);

        // Update Redux store
        dispatch(fetchPlantsSuccess(plantsResponse));
        dispatch(fetchMaintenanceSuccess(maintenanceResponse));
        dispatch(fetchAlertsSuccess(alertsResponse));
        dispatch(fetchTechniciansSuccess(techniciansResponse));

      } catch (error) {
        console.error('Error fetching admin data:', error);
        dispatch(fetchPlantsFailure(error.message));
        dispatch(fetchMaintenanceFailure(error.message));
        dispatch(fetchAlertsFailure(error.message));
        dispatch(fetchTechniciansFailure(error.message));
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [dispatch]);

  // Calculate statistics
  useEffect(() => {
    if (plants && maintenance && alerts && technicians) {
      const totalPlants = plants.length;
      const activeAlerts = alerts.filter(alert => 
        alert.status === 'active' || alert.status === 'acknowledged'
      ).length;
      const pendingMaintenance = maintenance.filter(maint => 
        maint.status === 'scheduled' || maint.status === 'in_progress'
      ).length;
      const availableTechnicians = technicians.filter(tech => 
        tech.technician_info?.availability === 'available'
      ).length;

      setStats({
        totalPlants,
        activeAlerts,
        pendingMaintenance,
        availableTechnicians
      });
    }
  }, [plants, maintenance, alerts, technicians]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-2 text-gray-600">
                Welcome, {user?.profile?.first_name || user?.username}! 
                Manage plants, maintenance, and alerts.
              </p>
            </div>
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
              Administrator
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Managed Plants</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalPlants}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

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

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Maintenance</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.pendingMaintenance}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Available Technicians</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.availableTechnicians}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', name: 'Overview', icon: '📊' },
                { id: 'plants', name: 'Plant Management', icon: '🏭' },
                { id: 'maintenance', name: 'Maintenance', icon: '🔧' },
                { id: 'alerts', name: 'Alert System', icon: '🚨' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white shadow rounded-lg">
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Management Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Quick Actions</h4>
                      <div className="space-y-2">
                        <button 
                          onClick={() => setActiveTab('plants')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">Add New Plant</div>
                          <div className="text-sm text-gray-500">Register a new solar power plant</div>
                        </button>
                        <button 
                          onClick={() => setActiveTab('maintenance')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">Schedule Maintenance</div>
                          <div className="text-sm text-gray-500">Create new maintenance tasks</div>
                        </button>
                        <button 
                          onClick={() => setActiveTab('alerts')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-red-300 hover:bg-red-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">Manage Alerts</div>
                          <div className="text-sm text-gray-500">View and acknowledge system alerts</div>
                        </button>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Priority Tasks</h4>
                      <div className="space-y-3">
                        {alerts
                          .filter(alert => alert.status === 'active' && alert.severity === 'critical')
                          .slice(0, 3)
                          .map((alert) => (
                            <div key={alert._id} className="flex items-center justify-between p-2 bg-white rounded border border-red-200">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                                <div className="text-xs text-gray-500">{alert.plant_id}</div>
                              </div>
                              <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                                Critical
                              </span>
                            </div>
                          ))
                        }
                        {alerts.filter(alert => alert.status === 'active' && alert.severity === 'critical').length === 0 && (
                          <div className="text-center py-4 text-gray-500">
                            No critical alerts at the moment
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Maintenance Status</h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {maintenance.filter(m => m.status === 'completed').length}
                      </div>
                      <div className="text-sm text-green-800">Completed</div>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {maintenance.filter(m => m.status === 'in_progress').length}
                      </div>
                      <div className="text-sm text-blue-800">In Progress</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {maintenance.filter(m => m.status === 'scheduled').length}
                      </div>
                      <div className="text-sm text-yellow-800">Scheduled</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {maintenance.filter(m => m.status === 'overdue').length}
                      </div>
                      <div className="text-sm text-red-800">Overdue</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'plants' && (
              <PlantManagement 
                plants={plants}
                loading={plantsLoading}
                userRole="admin"
                canEdit={true}
              />
            )}

            {activeTab === 'maintenance' && (
              <MaintenanceManagement 
                maintenance={maintenance}
                plants={plants}
                technicians={technicians}
                userRole="admin"
                currentUserId={user?._id}
                canEdit={true}
              />
            )}

            {activeTab === 'alerts' && (
              <AlertManagement 
                alerts={alerts}
                technicians={technicians}
                userRole="admin"
                currentUserId={user?._id}
                canEdit={true}
              />
            )}
          </div>
        </div>

        {/* Admin Notes */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Admin Permissions</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <div>✓ Can manage all plants (create, update, delete)</div>
            <div>✓ Can create and assign maintenance tasks</div>
            <div>✓ Can view and acknowledge all alerts</div>
            <div>✓ Can assign technicians to tasks and alerts</div>
            <div className="text-red-600 mt-2">❌ Cannot modify user roles or delete super admins</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;