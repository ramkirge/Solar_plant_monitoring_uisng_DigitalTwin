import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { 
  createMaintenanceStart,
  createMaintenanceSuccess,
  createMaintenanceFailure,
  updateMaintenanceStart,
  updateMaintenanceSuccess,
  updateMaintenanceFailure,
  deleteMaintenanceStart,
  deleteMaintenanceSuccess,
  deleteMaintenanceFailure,
  updateMaintenanceStatusStart,
  updateMaintenanceStatusSuccess,
  updateMaintenanceStatusFailure
} from '../store/slices/maintenanceSlice';
import { maintenanceService } from '../services/maintenanceService';

const MaintenanceManagement = ({ maintenance, plants, technicians, userRole, currentUserId, canEdit = true }) => {
  const dispatch = useDispatch();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedMaintenance, setSelectedMaintenance] = useState(null);
  const [assignTo, setAssignTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    equipment_type: 'solar_panel',
    equipment_id: '',
    plant_id: '',
    maintenance_type: 'preventive',
    priority: 'medium',
    category: 'electrical',
    scheduled_date: '',
    estimated_duration: '',
    estimated_cost: '',
    assigned_technician: ''
  });


  // Initialize form with available plants
  useEffect(() => {
    // const plant1 = plants
    // console.log(plants)
    if (plants && plants.length > 0 && !formData.plant_id) {

      setFormData(prev => ({
        ...prev,
        plant_id: plants[0].plant_id || ''
      }));
    }
  }, [plants]);

  // console.log("maintenance: ", maintenance)
  // console.log("userRole: ", userRole)
  // Filter maintenance based on user role
  const filteredMaintenance = userRole === 'technician' 
    ? maintenance.filter(m => {
        // Handle both string and object formats for assigned_technician
        // {console.log(JSON.stringify(m.assigned_technician._id) === currentUserId)}
        // console.log(currentUserId)

        const techId = JSON.stringify(m?.assigned_technician?._id)
        // const techId = typeof m.assigned_technician === 'object' 
        //   ? m.assigned_technician?._id 
        //   : m.assigned_technician;
        
        return techId === currentUserId;
      })
    : maintenance;

  // Get technician name by ID
  const getTechnicianName = (technicianId) => {
    if (!technicianId) return 'Unassigned';
    
    // Handle both string and object formats
    const techId = typeof technicianId === 'object' 
      ? technicianId?._id 
      : technicianId;

    if (!techId) return 'Unassigned';

    const technician = technicians?.find((tech) => tech._id === techId);
    
    if (!technician) return 'Unknown Technician';
    
    const firstName = technician.profile?.first_name || '';
    const lastName = technician.profile?.last_name || '';
    const username = technician.username || '';
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (username) {
      return username;
    }
    
    return 'Unnamed Technician';
  };

  const handleCreateMaintenance = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      dispatch(createMaintenanceStart());
      // console.log("Formdata: " + formData.plant_id)
      // Prepare data according to your database schema
      const maintenanceData = {
        title: formData.title,
        description: formData.description,
        equipment_type: formData.equipment_type,
        equipment_id: formData.equipment_id || `${formData.equipment_type}-${Date.now()}`,
        plant_id: formData.plant_id,
        maintenance_type: formData.maintenance_type,
        priority: formData.priority,
        category: formData.category,
        scheduled_date: new Date(formData.scheduled_date).toISOString(),
        estimated_duration: parseInt(formData.estimated_duration) || 1,
        estimated_cost: parseInt(formData.estimated_cost) || 0,
        status: formData.assigned_technician ? 'scheduled' : 'unassigned',
        assigned_technician: formData.assigned_technician || undefined,
        risk_assessment: {
          level: formData.priority === 'critical' || formData.priority === 'high' ? 'high' : 'medium',
          notes: 'Auto-generated risk assessment'
        }
      };

      console.log('Creating maintenance with data:', maintenanceData);
      
      const response = await maintenanceService.createMaintenance(maintenanceData);
      dispatch(createMaintenanceSuccess(response));
      
      setShowCreateModal(false);
      setFormData({
        title: '', 
        description: '', 
        equipment_type: 'solar_panel', 
        equipment_id: '', 
        plant_id: plants?.[0]?._id || '',
        maintenance_type: 'preventive', 
        priority: 'medium', 
        category: 'electrical', 
        scheduled_date: '',
        estimated_duration: '', 
        estimated_cost: '',
        assigned_technician: ''
      });
    } catch (error) {
      console.error('Error creating maintenance:', error);
      dispatch(createMaintenanceFailure(error.message));
      alert(`Failed to create maintenance: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMaintenance = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      dispatch(updateMaintenanceStart());
      
      const updateData = {
        title: formData.title,
        description: formData.description,
        equipment_type: formData.equipment_type,
        equipment_id: formData.equipment_id,
        plant_id: formData.plant_id,
        maintenance_type: formData.maintenance_type,
        priority: formData.priority,
        category: formData.category,
        scheduled_date: formData.scheduled_date ? new Date(formData.scheduled_date).toISOString() : selectedMaintenance.scheduled_date,
        estimated_duration: parseInt(formData.estimated_duration) || selectedMaintenance.estimated_duration,
        estimated_cost: parseInt(formData.estimated_cost) || selectedMaintenance.estimated_cost
      };

      const response = await maintenanceService.updateMaintenance(selectedMaintenance._id, updateData);
      dispatch(updateMaintenanceSuccess(response));
      
      setShowEditModal(false);
      setSelectedMaintenance(null);
    } catch (error) {
      console.error('Error updating maintenance:', error);
      dispatch(updateMaintenanceFailure(error.message));
      alert(`Failed to update maintenance: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (maintenanceId, status) => {
    try {
      dispatch(updateMaintenanceStatusStart());
      const response = await maintenanceService.updateMaintenanceStatus(maintenanceId, { status });
      dispatch(updateMaintenanceStatusSuccess(response));
    } catch (error) {
      console.error('Error updating status:', error);
      dispatch(updateMaintenanceStatusFailure(error.message));
    }
  };

  const handleAssignMaintenance = async (e) => {
    e.preventDefault();
    if (!assignTo) {
      alert('Please select a technician');
      return;
    }
    
    setLoading(true);
    try {
      dispatch(updateMaintenanceStart());
      
      console.log('🔄 Assigning maintenance:', selectedMaintenance._id, 'to technician:', assignTo);
      
      const updateData = {
        assigned_technician: assignTo,
        status: 'scheduled'
      };
      
      const response = await maintenanceService.updateMaintenance(selectedMaintenance._id, updateData);
      console.log('✅ Assignment response:', response);
      
      // Handle different response structures
      if (response && (response.maintenance || response._id)) {
        dispatch(updateMaintenanceSuccess(response));
      } else {
        // Fallback: create success action with expected data
        dispatch(updateMaintenanceSuccess({
          _id: selectedMaintenance._id,
          ...selectedMaintenance,
          assigned_technician: assignTo,
          status: 'scheduled'
        }));
      }
      
      setShowAssignModal(false);
      setSelectedMaintenance(null);
      setAssignTo('');
      
    } catch (error) {
      console.error('❌ Error assigning maintenance:', error);
      dispatch(updateMaintenanceFailure(error.message));
      alert(`Failed to assign maintenance: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignMaintenance = async (maintenanceId) => {
    if (window.confirm('Are you sure you want to unassign this maintenance task?')) {
      try {
        dispatch(updateMaintenanceStart());
        
        const updateData = {
          assigned_technician: null,
          status: 'unassigned'
        };
        
        const response = await maintenanceService.updateMaintenance(maintenanceId, updateData);
        dispatch(updateMaintenanceSuccess(response));
        
      } catch (error) {
        console.error('Error unassigning maintenance:', error);
        dispatch(updateMaintenanceFailure(error.message));
      }
    }
  };

  const handleDeleteMaintenance = async (maintenanceId) => {
    if (window.confirm('Are you sure you want to delete this maintenance record?')) {
      try {
        dispatch(deleteMaintenanceStart());
        await maintenanceService.deleteMaintenance(maintenanceId);
        dispatch(deleteMaintenanceSuccess(maintenanceId));
      } catch (error) {
        console.error('Error deleting maintenance:', error);
        dispatch(deleteMaintenanceFailure(error.message));
      }
    }
  };

  const openEditModal = (maintenance) => {
    setSelectedMaintenance(maintenance);
    setFormData({
      title: maintenance.title || '',
      description: maintenance.description || '',
      equipment_type: maintenance.equipment_type || 'solar_panel',
      equipment_id: maintenance.equipment_id || '',
      plant_id: maintenance.plant_id || '',
      maintenance_type: maintenance.maintenance_type || 'preventive',
      priority: maintenance.priority || 'medium',
      category: maintenance.category || 'electrical',
      scheduled_date: maintenance.scheduled_date ? new Date(maintenance.scheduled_date).toISOString().split('T')[0] : '',
      estimated_duration: maintenance.estimated_duration || '',
      estimated_cost: maintenance.estimated_cost || '',
      assigned_technician: maintenance.assigned_technician || ''
    });
    setShowEditModal(true);
  };

  const openAssignModal = (maintenance) => {
    setSelectedMaintenance(maintenance);
    
    // Handle both string and object formats for assigned_technician
    const currentTechId = typeof maintenance.assigned_technician === 'object' 
      ? maintenance.assigned_technician?._id 
      : maintenance.assigned_technician;
    
    setAssignTo(currentTechId || '');
    setShowAssignModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'scheduled': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'unassigned': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get unique equipment IDs for dropdown
  const getEquipmentOptions = () => {
    const equipmentMap = {
      solar_panel: ['A1-ALL', 'A2-ALL', 'B1-ALL'],
      inverter: ['INVT-1', 'INVT-2', 'INV001'],
      transformer: ['TRF-1', 'TRF-2'],
      monitoring_system: ['MON-1', 'MON-2'],
      battery_storage: ['BAT-1', 'BAT-2'],
      switchgear: ['SWG-1', 'SWG-2']
    };
    return equipmentMap[formData.equipment_type] || [];
  };

  return (
    <div className="bg-white shadow rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Maintenance Management</h2>
          {canEdit && userRole !== 'technician' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              + Schedule Maintenance
            </button>
          )}
        </div>
      </div>

      {/* Maintenance Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Maintenance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Equipment
              </th>
              {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned To
              </th> */}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Priority
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Scheduled Date
              </th>
              {canEdit && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {/* {console.log("filteredMaintenance: "+ filteredMaintenance)} */}
            {filteredMaintenance?.length > 0 ? (
              filteredMaintenance.map((maint) => (
                <tr key={maint._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{maint.title}</div>
                    <div className="text-sm text-gray-500 capitalize">{maint.maintenance_type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 capitalize">{maint.equipment_type?.replace('_', ' ')}</div>
                    <div className="text-sm text-gray-500">{maint.equipment_id}</div>
                    <div className="text-xs text-gray-400">{maint.plant_id}</div>
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {getTechnicianName(maint.assigned_technician)}
                    </div>
                    {!maint.assigned_technician && (
                      <div className="text-xs text-yellow-600">Not assigned</div>
                    )}
                  </td> */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(maint.priority)}`}>
                      {maint.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(maint.status)}`}>
                      {maint.status?.replace('_', ' ') || 'unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {maint.scheduled_date ? new Date(maint.scheduled_date).toLocaleDateString() : 'Not scheduled'}
                  </td>
                  {canEdit && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {userRole === 'technician' ? (
                        <div className="space-x-2">
                          {maint.status === 'scheduled' && (
                            <button
                              onClick={() => handleUpdateStatus(maint._id, 'in_progress')}
                              className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 border border-blue-200 rounded hover:bg-blue-50"
                            >
                              Start Work
                            </button>
                          )}
                          {maint.status === 'in_progress' && (
                            <button
                              onClick={() => handleUpdateStatus(maint._id, 'completed')}
                              className="text-green-600 hover:text-green-900 text-xs px-2 py-1 border border-green-200 rounded hover:bg-green-50"
                            >
                              Mark Complete
                            </button>
                          )}
                          {(maint.status === 'scheduled' || maint.status === 'in_progress') && (
                            <button
                              onClick={() => handleUpdateStatus(maint._id, 'cancelled')}
                              className="text-red-600 hover:text-red-900 text-xs px-2 py-1 border border-red-200 rounded hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => openEditModal(maint)}
                            className="text-indigo-600 hover:text-indigo-900 text-xs px-2 py-1 border border-indigo-200 rounded hover:bg-indigo-50"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openAssignModal(maint)}
                            className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 border border-blue-200 rounded hover:bg-blue-50"
                          >
                            {maint.assigned_technician ? 'Reassign' : 'Assign'}
                          </button>
                          {maint.assigned_technician && (
                            <button
                              onClick={() => handleUnassignMaintenance(maint._id)}
                              className="text-orange-600 hover:text-orange-900 text-xs px-2 py-1 border border-orange-200 rounded hover:bg-orange-50"
                            >
                              Unassign
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteMaintenance(maint._id)}
                            className="text-red-600 hover:text-red-900 text-xs px-2 py-1 border border-red-200 rounded hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={canEdit ? 7 : 6} className="px-6 py-8 text-center text-gray-500">
                  {userRole === 'technician' 
                    ? 'No maintenance tasks assigned to you.'
                    : 'No maintenance records found.'
                  }
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Maintenance Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule Maintenance</h3>
              <form onSubmit={handleCreateMaintenance}>
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter maintenance title"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      rows="2"
                      placeholder="Describe the maintenance task"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Plant ID *</label>
                      <select
                        required
                        value={formData.plant_id}
                        onChange={(e) => setFormData({...formData, plant_id: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select Plant</option>
                        {plants?.map((plant) => (
                          <option key={plant._id} value={plant._id}>
                            {plant._id} - {plant.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Equipment Type *</label>
                      <select
                        value={formData.equipment_type}
                        onChange={(e) => setFormData({...formData, equipment_type: e.target.value, equipment_id: ''})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="solar_panel">Solar Panel</option>
                        <option value="inverter">Inverter</option>
                        <option value="transformer">Transformer</option>
                        <option value="monitoring_system">Monitoring System</option>
                        <option value="battery_storage">Battery Storage</option>
                        <option value="switchgear">Switchgear</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Equipment ID</label>
                    <select
                      value={formData.equipment_id}
                      onChange={(e) => setFormData({...formData, equipment_id: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Equipment ID</option>
                      {getEquipmentOptions().map((equipmentId) => (
                        <option key={equipmentId} value={equipmentId}>
                          {equipmentId}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Maintenance Type *</label>
                      <select
                        value={formData.maintenance_type}
                        onChange={(e) => setFormData({...formData, maintenance_type: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="preventive">Preventive</option>
                        <option value="corrective">Corrective</option>
                        <option value="predictive">Predictive</option>
                        <option value="emergency">Emergency</option>
                        <option value="upgrade">Upgrade</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Category *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="electrical">Electrical</option>
                        <option value="mechanical">Mechanical</option>
                        <option value="software">Software</option>
                        <option value="cleaning">Cleaning</option>
                        <option value="inspection">Inspection</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Priority *</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({...formData, priority: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Assign to Technician</label>
                      <select
                        value={formData.assigned_technician}
                        onChange={(e) => setFormData({...formData, assigned_technician: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select Technician (Optional)</option>
                        {technicians?.map((tech) => (
                          <option key={tech._id} value={tech._id}>
                            {tech.profile?.first_name} {tech.profile?.last_name} ({tech.username})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Scheduled Date *</label>
                      <input
                        type="date"
                        required
                        value={formData.scheduled_date}
                        onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Duration (hours)</label>
                      <input
                        type="number"
                        value={formData.estimated_duration}
                        onChange={(e) => setFormData({...formData, estimated_duration: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder="e.g., 2"
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Estimated Cost ($)</label>
                    <input
                      type="number"
                      value={formData.estimated_cost}
                      onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., 500"
                      min="0"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Scheduling...' : 'Schedule Maintenance'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Maintenance Modal */}
      {showEditModal && selectedMaintenance && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Maintenance</h3>
              <form onSubmit={handleUpdateMaintenance}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      rows="3"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Priority</label>
                      <select
                        value={formData.priority}
                        onChange={(e) => setFormData({...formData, priority: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={selectedMaintenance.status}
                        onChange={(e) => handleUpdateStatus(selectedMaintenance._id, e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="unassigned">Unassigned</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Duration (hours)</label>
                      <input
                        type="number"
                        value={formData.estimated_duration}
                        onChange={(e) => setFormData({...formData, estimated_duration: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Estimated Cost ($)</label>
                      <input
                        type="number"
                        value={formData.estimated_cost}
                        onChange={(e) => setFormData({...formData, estimated_cost: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Scheduled Date</label>
                    <input
                      type="date"
                      value={formData.scheduled_date}
                      onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Assign Maintenance Modal */}
      {showAssignModal && selectedMaintenance && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Maintenance</h3>
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-900">{selectedMaintenance.title}</h4>
                <p className="text-sm text-gray-600 capitalize">{selectedMaintenance.equipment_type?.replace('_', ' ')} • {selectedMaintenance.equipment_id}</p>
                <p className="text-sm text-gray-600">Plant: {selectedMaintenance.plant_id}</p>
                <p className="text-sm text-gray-600">Priority: <span className="font-medium capitalize">{selectedMaintenance.priority}</span></p>
                <p className="text-sm text-gray-600">Status: <span className="font-medium capitalize">{selectedMaintenance.status}</span></p>
              </div>
              <form onSubmit={handleAssignMaintenance}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assign to Technician *</label>
                    
                    {selectedMaintenance.assigned_technician && (
                      <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-sm text-yellow-800">
                          Currently assigned to: <strong>{getTechnicianName(selectedMaintenance.assigned_technician)}</strong>
                        </p>
                      </div>
                    )}
                    
                    <select
                      value={assignTo}
                      onChange={(e) => setAssignTo(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Technician</option>
                      {technicians && technicians.length > 0 ? (
                        technicians.map((tech) => (
                          <option key={tech._id} value={tech._id}>
                            {tech.profile?.first_name} {tech.profile?.last_name} ({tech.username})
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>No technicians available</option>
                      )}
                    </select>
                    
                    {!technicians || technicians.length === 0 && (
                      <p className="mt-1 text-sm text-red-600">No technicians found in the system.</p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAssignModal(false);
                      setAssignTo('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!assignTo || loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Assigning...' : 'Assign'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceManagement;