import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
import { maintenanceService } from '../services/maintenanceService';
import { alertService } from '../services/alertService';
import MaintenanceManagement from '../components/MaintenanceManagement';
import AlertManagement from '../components/AlertManagement';

const Technician = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { maintenance, loading: maintenanceLoading } = useSelector(state => state.maintenance);
  const { alerts, loading: alertsLoading } = useSelector(state => state.alerts);
  // console.log("ALERTS: ", alerts)
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    assignedMaintenance: 0,
    completedMaintenance: 0,
    assignedAlerts: 0,
    resolvedAlerts: 0
  });

  // Fetch technician data
  useEffect(() => {
    const fetchTechnicianData = async () => {
      try {
        setLoading(true);
        
        // Fetch data filtered for this technician
        const [maintenanceResponse, alertsResponse] = await Promise.all([
          maintenanceService.getMaintenanceRecords(),
          alertService.getAlerts()
        ]);

        // Update Redux store
        // console.log("maintenanceResponse", maintenanceResponse)
        dispatch(fetchMaintenanceSuccess(maintenanceResponse));
        // console.log("alertsResponse", alertsResponse)
        dispatch(fetchAlertsSuccess(alertsResponse));
        

      } catch (error) {
        console.error('Error fetching technician data:', error);
        dispatch(fetchMaintenanceFailure(error.message));
        dispatch(fetchAlertsFailure(error.message));
      } finally {
        setLoading(false);
      }
    };

    fetchTechnicianData();
  }, [dispatch]);

  // Filter data for this technician and calculate statistics
  useEffect(() => {
    if (maintenance && alerts && user) {
      const new_maintenance = maintenance
      const user1 = JSON.stringify(user.id)
      // console.log("new_maintenance ", new_maintenance)
      // console.log("new_maintenance data ", new_maintenance[0]?.assigned_technician)
      // console.log("user: "+ user1)
      const assignedMaintenance = new_maintenance
      ?.filter(maint => 
       JSON.stringify(maint?.assigned_technician?._id) === user1
        // console.log(JSON.stringify(maint?.assigned_technician?._id) === user1)
      );
      // console.log("assignedMaintenance1: ", assignedMaintenance)
      const completedMaintenance = assignedMaintenance.filter(maint => 
        maint.status === 'completed'
      );
      const new_alerts = alerts
      // console.log("alerts: ", new_alerts)
      // console.log("user1: "+ user1)
      const assignedAlerts = new_alerts.filter(alert => 
        JSON.stringify(alert?.assigned_to) === user1
      );
      // console.log("assignedAlerts1: ", assignedAlerts)
      const resolvedAlerts = new_alerts.filter(alert => 
        alert.status === 'resolved'
      );

      setStats({
        assignedMaintenance: assignedMaintenance.length,
        completedMaintenance: completedMaintenance.length,
        assignedAlerts: assignedAlerts.length,
        resolvedAlerts: resolvedAlerts.length
      });
    }
  }, [maintenance, alerts, user]);
  const new_maintenance = maintenance
  const user1 = JSON.stringify(user.id)
  // Get assigned maintenance for this technician
  const assignedMaintenance = new_maintenance?.filter(maint => 
    JSON.stringify(maint?.assigned_technician?._id) === user1
  ) || [];

  // Get assigned alerts for this technician
  const assignedAlerts = alerts?.filter(alert => 
    JSON.stringify(alert?.assigned_to) === user1
  ) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Technician Dashboard...</p>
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
              <h1 className="text-3xl font-bold text-gray-900">Technician Dashboard</h1>
              <p className="mt-2 text-gray-600">
                Welcome, {user?.profile?.first_name || user?.username}! 
                Manage your assigned tasks and alerts.
              </p>
            </div>
            <div className="bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm font-medium">
              Technician
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Assigned Tasks</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.assignedMaintenance}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Completed Tasks</dt>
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
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Assigned Alerts</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.assignedAlerts}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Resolved Alerts</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.resolvedAlerts}</dd>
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
                { id: 'maintenance', name: 'My Tasks', icon: '🔧' },
                { id: 'alerts', name: 'My Alerts', icon: '🚨' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-600'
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
                  <h3 className="text-lg font-medium text-gray-900 mb-4">My Work Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Today's Priorities</h4>
                      <div className="space-y-3">
                        {assignedMaintenance
                          .filter(maint => maint.status === 'scheduled' || maint.status === 'in_progress')
                          .slice(0, 3)
                          .map((maint) => (
                            <div key={maint._id} className="flex items-center justify-between p-3 bg-white rounded border">
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">{maint.title}</div>
                                <div className="text-xs text-gray-500">{maint.equipment_type} • {maint.plant_id}</div>
                                <div className="mt-1">
                                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                    maint.priority === 'critical' ? 'bg-red-100 text-red-800' :
                                    maint.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                    'bg-yellow-100 text-yellow-800'
                                  }`}>
                                    {maint.priority}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xs text-gray-500">
                                  {new Date(maint.scheduled_date).toLocaleDateString()}
                                </div>
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  maint.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                  'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {maint.status}
                                </span>
                              </div>
                            </div>
                          ))
                        }
                        {assignedMaintenance.filter(maint => maint.status === 'scheduled' || maint.status === 'in_progress').length === 0 && (
                          <div className="text-center py-4 text-gray-500">
                            No pending tasks assigned
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">Assigned Alerts</h4>
                      <div className="space-y-3">
                        {assignedAlerts
                          .filter(alert => alert.status === 'active' || alert.status === 'acknowledged')
                          .slice(0, 3)
                          .map((alert) => (
                            <div key={alert._id} className="flex items-center justify-between p-3 bg-white rounded border border-red-100">
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                                <div className="text-xs text-gray-500">{alert.plant_id}</div>
                              </div>
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                                alert.severity === 'error' ? 'bg-orange-100 text-orange-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {alert.severity}
                              </span>
                            </div>
                          ))
                        }
                        {assignedAlerts.filter(alert => alert.status === 'active' || alert.status === 'acknowledged').length === 0 && (
                          <div className="text-center py-4 text-gray-500">
                            No active alerts assigned
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Task Progress</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {assignedMaintenance.filter(m => m.status === 'in_progress').length}
                      </div>
                      <div className="text-sm text-blue-800">In Progress</div>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <div className="text-2xl font-bold text-yellow-600">
                        {assignedMaintenance.filter(m => m.status === 'scheduled').length}
                      </div>
                      <div className="text-sm text-yellow-800">Scheduled</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {assignedMaintenance.filter(m => m.status === 'completed').length}
                      </div>
                      <div className="text-sm text-green-800">Completed</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'maintenance' && (
              <MaintenanceManagement 
                maintenance={assignedMaintenance}
                plants={[]} // Technicians don't need plant management
                technicians={[]} // Technicians don't need technician list
                userRole="technician"
                currentUserId={user1}
                canEdit={true}
              />
            )}
            {/* {activeTab === 'alerts' && console.log("assignedAlerts: ", assignedAlerts)} */}
            {activeTab === 'alerts' && (
              <AlertManagement 
                alerts={assignedAlerts}
                technicians={[]} // Technicians can't assign alerts
                userRole="technician"
                currentUserId={user1}
                canEdit={true}
              />
            )}
          </div>
        </div>

        {/* Technician Notes */}
        <div className="mt-8 bg-orange-50 border border-orange-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-orange-900 mb-2">Technician Permissions</h3>
          <div className="text-sm text-orange-800 space-y-1">
            <div>✓ Can view and update assigned maintenance tasks</div>
            <div>✓ Can resolve assigned alerts</div>
            <div>✓ Can update work progress and completion status</div>
            <div className="text-red-600 mt-2">❌ Cannot create plants or assign users</div>
            <div className="text-red-600">❌ Cannot modify non-assigned maintenance or alerts</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Technician;