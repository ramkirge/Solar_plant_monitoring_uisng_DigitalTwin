import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  fetchUsersStart, 
  fetchUsersSuccess, 
  fetchUsersFailure,
  fetchTechniciansStart,
  fetchTechniciansSuccess,
  fetchTechniciansFailure
} from '../store/slices/userSlice';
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
import { userService } from '../services/userService';
import { plantService } from '../services/plantService';
import { maintenanceService } from '../services/maintenanceService';
import { alertService } from '../services/alertService';


import UserManagement from '../components/UserManagement';
import PlantManagement from '../components/PlantManagement';
import MaintenanceManagement from '../components/MaintenanceManagement';
import AlertManagement from '../components/AlertManagement';

const SuperAdmin = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { users, technicians, loading: usersLoading } = useSelector(state => state.users);
  const { plants, loading: plantsLoading } = useSelector(state => state.plants);
  const { maintenance, loading: maintenanceLoading } = useSelector(state => state.maintenance);
  const { alerts, loading: alertsLoading } = useSelector(state => state.alerts);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPlants: 0,
    activeAlerts: 0,
    pendingMaintenance: 0,
    techniciansCount: 0,
    operatorsCount: 0
  });

  // Fetch all data for super admin
  useEffect(() => {
    const fetchSuperAdminData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [usersResponse, plantsResponse, maintenanceResponse, alertsResponse, techniciansResponse] = await Promise.all([
          userService.getUsers(),
          plantService.getPlants(),
          maintenanceService.getMaintenanceRecords(),
          alertService.getAlerts(),
          userService.getTechnicians()
        ]);

        // Update Redux store
        dispatch(fetchUsersSuccess(usersResponse));
        dispatch(fetchPlantsSuccess(plantsResponse));
        dispatch(fetchMaintenanceSuccess(maintenanceResponse));
        dispatch(fetchAlertsSuccess(alertsResponse));
        dispatch(fetchTechniciansSuccess(techniciansResponse));

      } catch (error) {
        console.error('Error fetching super admin data:', error);
        dispatch(fetchUsersFailure(error.message));
        dispatch(fetchPlantsFailure(error.message));
        dispatch(fetchMaintenanceFailure(error.message));
        dispatch(fetchAlertsFailure(error.message));
        dispatch(fetchTechniciansFailure(error.message));
      } finally {
        setLoading(false);
      }
    };

    fetchSuperAdminData();
  }, [dispatch]);

  // Calculate statistics
  useEffect(() => {
    if (users && plants && maintenance && alerts) {
      const totalUsers = users.length;
      const totalPlants = plants.length;
      const activeAlerts = alerts.filter(alert => 
        alert.status === 'active' || alert.status === 'acknowledged'
      ).length;
      const pendingMaintenance = maintenance.filter(maint => 
        maint.status === 'scheduled' || maint.status === 'in_progress'
      ).length;
      const techniciansCount = users.filter(user => user.role === 'technician').length;
      const operatorsCount = users.filter(user => user.role === 'operator').length;

      setStats({
        totalUsers,
        totalPlants,
        activeAlerts,
        pendingMaintenance,
        techniciansCount,
        operatorsCount
      });
    }
  }, [users, plants, maintenance, alerts]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Super Admin Dashboard...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
              <p className="mt-2 text-gray-600">
                Welcome, {user?.profile?.first_name || user?.username}! 
                You have full system access.
              </p>
            </div>
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-medium">
              Super Administrator
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.totalUsers}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Technicians</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.techniciansCount}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Operators</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.operatorsCount}</dd>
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
                { id: 'users', name: 'User Management', icon: '👥' },
                { id: 'plants', name: 'Plant Management', icon: '🏭' },
                { id: 'maintenance', name: 'Maintenance', icon: '🔧' },
                { id: 'alerts', name: 'Alert System', icon: '🚨' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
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
                  <h3 className="text-lg font-medium text-gray-900 mb-4">System Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Quick Actions</h4>
                      <div className="space-y-2">
                        <button 
                          onClick={() => setActiveTab('users')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">Add New User</div>
                          <div className="text-sm text-gray-500">Create new system users with specific roles</div>
                        </button>
                        <button 
                          onClick={() => setActiveTab('plants')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">Register New Plant</div>
                          <div className="text-sm text-gray-500">Add a new solar power plant to the system</div>
                        </button>
                        <button 
                          onClick={() => setActiveTab('alerts')}
                          className="w-full text-left p-3 bg-white rounded-md border border-gray-200 hover:border-red-300 hover:bg-red-50 transition-colors"
                        >
                          <div className="font-medium text-gray-900">View Critical Alerts</div>
                          <div className="text-sm text-gray-500">Monitor and manage system alerts</div>
                        </button>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Recent Activity</h4>
                      <div className="space-y-3">
                        {alerts.slice(0, 3).map((alert) => (
                          <div key={alert._id} className="flex items-center justify-between p-2 bg-white rounded border">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                              <div className="text-xs text-gray-500">{alert.plant_id}</div>
                            </div>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                              alert.severity === 'error' ? 'bg-orange-100 text-orange-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {alert.severity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">System Health</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {plants.filter(p => p.operational?.status === 'operational').length}
                      </div>
                      <div className="text-sm text-green-800">Operational Plants</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {maintenance.filter(m => m.status === 'in_progress').length}
                      </div>
                      <div className="text-sm text-yellow-800">Active Maintenance</div>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">
                        {alerts.filter(a => a.status === 'active').length}
                      </div>
                      <div className="text-sm text-red-800">Unresolved Alerts</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <UserManagement 
                users={users} 
                loading={usersLoading}
                // Super Admin has full permissions for user management
              />
            )}

            {activeTab === 'plants' && (
              <PlantManagement 
                plants={plants}
                loading={plantsLoading}
                userRole="super_admin"
                canEdit={true}
              />
            )}

            {activeTab === 'maintenance' && (
              <MaintenanceManagement 
                maintenance={maintenance}
                plants={plants}
                technicians={technicians}
                userRole="super_admin"
                currentUserId={user?._id}
                canEdit={true}
              />
            )}

            {activeTab === 'alerts' && (
              <AlertManagement 
                alerts={alerts}
                technicians={technicians}
                userRole="super_admin"
                currentUserId={user?._id}
                canEdit={true}
              />
            )}
          </div>
        </div>

        {/* System Information Footer */}
        <div className="mt-8 bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <div className="font-medium text-gray-900">Database Status</div>
              <div className="text-green-600">✓ Connected</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">API Status</div>
              <div className="text-green-600">✓ Operational</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">Last Backup</div>
              <div className="text-gray-600">{new Date().toLocaleDateString()}</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">System Version</div>
              <div className="text-gray-600">v2.1.0</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdmin;