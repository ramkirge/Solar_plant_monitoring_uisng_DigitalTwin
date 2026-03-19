// import React, { useState } from 'react';
// import { useDispatch } from 'react-redux';
// import { 
//   createAlertStart,
//   createAlertSuccess,
//   createAlertFailure,
//   updateAlertStart,
//   updateAlertSuccess,
//   updateAlertFailure,
//   deleteAlertStart,
//   deleteAlertSuccess,
//   deleteAlertFailure,
//   acknowledgeAlertStart,
//   acknowledgeAlertSuccess,
//   acknowledgeAlertFailure,
//   resolveAlertStart,
//   resolveAlertSuccess,
//   resolveAlertFailure,
//   assignAlertStart,
//   assignAlertSuccess,
//   assignAlertFailure
// } from '../store/slices/alertSlice';
// import { alertService } from '../services/alertService';

// const AlertManagement = ({ alerts, technicians, userRole, currentUserId, canEdit = true }) => {
//   const dispatch = useDispatch();
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showAssignModal, setShowAssignModal] = useState(false);
//   const [showResolveModal, setShowResolveModal] = useState(false);
//   const [selectedAlert, setSelectedAlert] = useState(null);
//   const [assignTo, setAssignTo] = useState('');
//   const [resolutionNotes, setResolutionNotes] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     type: 'performance',
//     sub_type: '',
//     severity: 'warning',
//     plant_id: 'SP50KW',
//     source: {
//       system: 'manual',
//       component: '',
//       equipment_id: ''
//     },
//     equipment_id: '',
//     auto_resolve: false
//   });

//   // Filter alerts based on user role
//   const filteredAlerts = userRole === 'technician' 
//     ? alerts.filter(alert => {
//         // Handle both string and object formats for assigned_to
//         const assignedToId = typeof alert.assigned_to === 'object' 
//           ? alert.assigned_to?._id 
//           : alert.assigned_to;
        
//         return assignedToId === currentUserId;
//       })
//     : alerts;

//   // Get technician name by ID
//   const getTechnicianName = (technicianId) => {
//     if (!technicianId) return 'Unassigned';
    
//     // Handle both string and object formats
//     const techId = typeof technicianId === 'object' 
//       ? technicianId?._id 
//       : technicianId;

//     if (!techId) return 'Unassigned';

//     const technician = technicians?.find((tech) => tech._id === techId);
    
//     if (!technician) return 'Unknown Technician';
    
//     const firstName = technician.profile?.first_name || '';
//     const lastName = technician.profile?.last_name || '';
//     const username = technician.username || '';
    
//     if (firstName && lastName) {
//       return `${firstName} ${lastName}`;
//     } else if (firstName) {
//       return firstName;
//     } else if (username) {
//       return username;
//     }
    
//     return 'Unnamed Technician';
//   };

//   const handleCreateAlert = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       dispatch(createAlertStart());
      
//       // Prepare data according to your database schema
//       const alertData = {
//         title: formData.title,
//         description: formData.description,
//         type: formData.type,
//         sub_type: formData.sub_type || getDefaultSubType(formData.type),
//         severity: formData.severity,
//         plant_id: formData.plant_id,
//         source: {
//           system: formData.source.system,
//           component: formData.source.component,
//           equipment_id: formData.equipment_id
//         },
//         equipment_id: formData.equipment_id,
//         status: 'active',
//         auto_resolve: formData.auto_resolve,
//         threshold: {
//           min: formData.type === 'performance' ? 0 : null,
//           max: formData.type === 'performance' ? 100 : null
//         },
//         current_values: {
//           value: formData.type === 'performance' ? 50 : null,
//           unit: formData.type === 'performance' ? '%' : null
//         }
//       };

//       console.log('Creating alert with data:', alertData);
      
//       const response = await alertService.createAlert(alertData);
//       dispatch(createAlertSuccess(response));
      
//       setShowCreateModal(false);
//       setFormData({
//         title: '', 
//         description: '', 
//         type: 'performance', 
//         sub_type: '',
//         severity: 'warning', 
//         plant_id: 'SP50KW',
//         source: { 
//           system: 'manual', 
//           component: '', 
//           equipment_id: '' 
//         },
//         equipment_id: '',
//         auto_resolve: false
//       });
//     } catch (error) {
//       console.error('Error creating alert:', error);
//       dispatch(createAlertFailure(error.message));
//       alert(`Failed to create alert: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getDefaultSubType = (type) => {
//     const subTypes = {
//       performance: 'efficiency_drop',
//       maintenance: 'preventive_due',
//       safety: 'safety_violation',
//       system: 'system_error'
//     };
//     return subTypes[type] || 'general';
//   };

//   const getSubTypeOptions = (type) => {
//     const subTypeMap = {
//       performance: [
//         { value: 'temperature_high', label: 'High Temperature' },
//         { value: 'efficiency_drop', label: 'Efficiency Drop' },
//         { value: 'voltage_fluctuation', label: 'Voltage Fluctuation' },
//         { value: 'power_output_low', label: 'Low Power Output' }
//       ],
//       maintenance: [
//         { value: 'preventive_due', label: 'Preventive Maintenance Due' },
//         { value: 'corrective_needed', label: 'Corrective Maintenance Needed' },
//         { value: 'inspection_due', label: 'Inspection Due' },
//         { value: 'cleaning_due', label: 'Cleaning Due' }
//       ],
//       safety: [
//         { value: 'safety_violation', label: 'Safety Violation' },
//         { value: 'emergency_stop', label: 'Emergency Stop' },
//         { value: 'fire_risk', label: 'Fire Risk' },
//         { value: 'electrical_hazard', label: 'Electrical Hazard' }
//       ],
//       system: [
//         { value: 'system_error', label: 'System Error' },
//         { value: 'communication_loss', label: 'Communication Loss' },
//         { value: 'sensor_failure', label: 'Sensor Failure' },
//         { value: 'data_anomaly', label: 'Data Anomaly' }
//       ]
//     };
//     return subTypeMap[type] || [];
//   };

//   const handleAcknowledgeAlert = async (alertId) => {
//     try {
//       dispatch(acknowledgeAlertStart());
//       const response = await alertService.acknowledgeAlert(alertId);
//       dispatch(acknowledgeAlertSuccess(response));
//     } catch (error) {
//       console.error('Error acknowledging alert:', error);
//       dispatch(acknowledgeAlertFailure(error.message));
//     }
//   };

//   const handleResolveAlert = async (e) => {
//     e.preventDefault();
//     if (!resolutionNotes.trim()) {
//       alert('Please provide resolution notes');
//       return;
//     }

//     try {
//       dispatch(resolveAlertStart());
//       const response = await alertService.resolveAlert(selectedAlert._id, {
//         resolution_notes: resolutionNotes,
//         action_taken: 'Manual resolution by user'
//       });
//       dispatch(resolveAlertSuccess(response));
//       setShowResolveModal(false);
//       setSelectedAlert(null);
//       setResolutionNotes('');
//     } catch (error) {
//       console.error('Error resolving alert:', error);
//       dispatch(resolveAlertFailure(error.message));
//     }
//   };

//   const handleAssignAlert = async (e) => {
//     e.preventDefault();
//     if (!assignTo) {
//       alert('Please select a technician');
//       return;
//     }
    
//     setLoading(true);
//     try {
//       dispatch(assignAlertStart());
      
//       console.log('🔄 Assigning alert:', selectedAlert._id, 'to technician:', assignTo);
      
//       const updateData = {
//         assigned_to: assignTo,
//         status: selectedAlert.status === 'active' ? 'acknowledged' : selectedAlert.status
//       };
      
//       const response = await alertService.assignAlert(selectedAlert._id, updateData);
//       console.log('✅ Assignment response:', response);
      
//       // Handle different response structures
//       if (response && (response.alert || response._id)) {
//         dispatch(assignAlertSuccess(response));
//       } else {
//         // Fallback: create success action with expected data
//         dispatch(assignAlertSuccess({
//           _id: selectedAlert._id,
//           ...selectedAlert,
//           assigned_to: assignTo,
//           status: selectedAlert.status === 'active' ? 'acknowledged' : selectedAlert.status
//         }));
//       }
      
//       setShowAssignModal(false);
//       setSelectedAlert(null);
//       setAssignTo('');
      
//     } catch (error) {
//       console.error('❌ Error assigning alert:', error);
//       dispatch(assignAlertFailure(error.message));
//       alert(`Failed to assign alert: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleUnassignAlert = async (alertId) => {
//     if (window.confirm('Are you sure you want to unassign this alert?')) {
//       try {
//         dispatch(updateAlertStart());
        
//         const updateData = {
//           assigned_to: null
//         };
        
//         const response = await alertService.updateAlert(alertId, updateData);
//         dispatch(updateAlertSuccess(response));
        
//       } catch (error) {
//         console.error('Error unassigning alert:', error);
//         dispatch(updateAlertFailure(error.message));
//       }
//     }
//   };

//   const handleDeleteAlert = async (alertId) => {
//     if (window.confirm('Are you sure you want to delete this alert?')) {
//       try {
//         dispatch(deleteAlertStart());
//         await alertService.deleteAlert(alertId);
//         dispatch(deleteAlertSuccess(alertId));
//       } catch (error) {
//         console.error('Error deleting alert:', error);
//         dispatch(deleteAlertFailure(error.message));
//       }
//     }
//   };

//   const openAssignModal = (alert) => {
//     setSelectedAlert(alert);
    
//     // Handle both string and object formats for assigned_to
//     const currentAssigneeId = typeof alert.assigned_to === 'object' 
//       ? alert.assigned_to?._id 
//       : alert.assigned_to;
    
//     setAssignTo(currentAssigneeId || '');
//     setShowAssignModal(true);
//   };

//   const openResolveModal = (alert) => {
//     setSelectedAlert(alert);
//     setResolutionNotes('');
//     setShowResolveModal(true);
//   };

//   const getSeverityColor = (severity) => {
//     switch (severity) {
//       case 'critical': return 'bg-red-100 text-red-800 border border-red-200';
//       case 'error': return 'bg-orange-100 text-orange-800 border border-orange-200';
//       case 'warning': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
//       case 'info': return 'bg-blue-100 text-blue-800 border border-blue-200';
//       default: return 'bg-gray-100 text-gray-800 border border-gray-200';
//     }
//   };

//   const getStatusColor = (status) => {
//     switch (status) {
//       case 'active': return 'bg-red-100 text-red-800 border border-red-200';
//       case 'acknowledged': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
//       case 'resolved': return 'bg-green-100 text-green-800 border border-green-200';
//       case 'dismissed': return 'bg-gray-100 text-gray-800 border border-gray-200';
//       case 'escalated': return 'bg-purple-100 text-purple-800 border border-purple-200';
//       default: return 'bg-gray-100 text-gray-800 border border-gray-200';
//     }
//   };

//   const getEquipmentOptions = () => {
//     return [
//       'INVT-1', 'INVT-2', 'A1-ALL', 'A2-ALL', 'B1-ALL', 
//       'TRF-1', 'TRF-2', 'MON-1', 'MON-2', 'BAT-1', 'BAT-2'
//     ];
//   };

//   return (
//     <div className="bg-white shadow rounded-lg">
//       {/* Header */}
//       <div className="px-6 py-4 border-b border-gray-200">
//         <div className="flex justify-between items-center">
//           <h2 className="text-xl font-semibold text-gray-900">Alert Management</h2>
//           {canEdit && userRole !== 'technician' && (
//             <button
//               onClick={() => setShowCreateModal(true)}
//               className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
//             >
//               + Create Alert
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Alerts Table */}
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Alert
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Type / Equipment
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Assigned To
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Severity
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Status
//               </th>
//               <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Triggered
//               </th>
//               {canEdit && (
//                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Actions
//                 </th>
//               )}
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {filteredAlerts?.length > 0 ? (
//               filteredAlerts.map((alert) => (
//                 <tr key={alert._id} className="hover:bg-gray-50">
//                   <td className="px-6 py-4">
//                     <div className="text-sm font-medium text-gray-900">{alert.title}</div>
//                     <div className="text-sm text-gray-500">{alert.description}</div>
//                     <div className="text-xs text-gray-400 capitalize">{alert.type} • {alert.sub_type?.replace('_', ' ')}</div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm text-gray-900">{alert.equipment_id || 'N/A'}</div>
//                     <div className="text-xs text-gray-500">{alert.plant_id}</div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm text-gray-900">
//                       {getTechnicianName(alert.assigned_to)}
//                     </div>
//                     {!alert.assigned_to && (
//                       <div className="text-xs text-yellow-600">Not assigned</div>
//                     )}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(alert.severity)}`}>
//                       {alert.severity}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(alert.status)}`}>
//                       {alert.status}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {alert.triggered_at ? new Date(alert.triggered_at).toLocaleDateString() : 'N/A'}
//                     <div className="text-xs text-gray-400">
//                       {alert.triggered_at ? new Date(alert.triggered_at).toLocaleTimeString() : ''}
//                     </div>
//                   </td>
//                   {canEdit && (
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
//                       {userRole === 'technician' ? (
//                         <div className="space-x-2">
//                           {alert.status === 'active' && (
//                             <button
//                               onClick={() => handleAcknowledgeAlert(alert._id)}
//                               className="text-yellow-600 hover:text-yellow-900 text-xs px-2 py-1 border border-yellow-200 rounded hover:bg-yellow-50"
//                             >
//                               Acknowledge
//                             </button>
//                           )}
//                           {(alert.status === 'active' || alert.status === 'acknowledged') && (
//                             <button
//                               onClick={() => openResolveModal(alert)}
//                               className="text-green-600 hover:text-green-900 text-xs px-2 py-1 border border-green-200 rounded hover:bg-green-50"
//                             >
//                               Resolve
//                             </button>
//                           )}
//                         </div>
//                       ) : (
//                         <div className="flex space-x-2">
//                           {alert.status !== 'resolved' && alert.status !== 'dismissed' && (
//                             <>
//                               <button
//                                 onClick={() => openAssignModal(alert)}
//                                 className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 border border-blue-200 rounded hover:bg-blue-50"
//                               >
//                                 {alert.assigned_to ? 'Reassign' : 'Assign'}
//                               </button>
//                               {alert.assigned_to && (
//                                 <button
//                                   onClick={() => handleUnassignAlert(alert._id)}
//                                   className="text-orange-600 hover:text-orange-900 text-xs px-2 py-1 border border-orange-200 rounded hover:bg-orange-50"
//                                 >
//                                   Unassign
//                                 </button>
//                               )}
//                               {alert.status === 'active' && (
//                                 <button
//                                   onClick={() => handleAcknowledgeAlert(alert._id)}
//                                   className="text-yellow-600 hover:text-yellow-900 text-xs px-2 py-1 border border-yellow-200 rounded hover:bg-yellow-50"
//                                 >
//                                   Ack
//                                 </button>
//                               )}
//                             </>
//                           )}
//                           <button
//                             onClick={() => handleDeleteAlert(alert._id)}
//                             className="text-red-600 hover:text-red-900 text-xs px-2 py-1 border border-red-200 rounded hover:bg-red-50"
//                           >
//                             Delete
//                           </button>
//                         </div>
//                       )}
//                     </td>
//                   )}
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={canEdit ? 7 : 6} className="px-6 py-8 text-center text-gray-500">
//                   {userRole === 'technician' 
//                     ? 'No alerts assigned to you.'
//                     : 'No alerts found.'
//                   }
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Create Alert Modal */}
//       {showCreateModal && (
//         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//           <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
//             <div className="mt-3">
//               <h3 className="text-lg font-medium text-gray-900 mb-4">Create Alert</h3>
//               <form onSubmit={handleCreateAlert}>
//                 <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700">Title *</label>
//                     <input
//                       type="text"
//                       required
//                       value={formData.title}
//                       onChange={(e) => setFormData({...formData, title: e.target.value})}
//                       className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                       placeholder="Enter alert title"
//                     />
//                   </div>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700">Description</label>
//                     <textarea
//                       value={formData.description}
//                       onChange={(e) => setFormData({...formData, description: e.target.value})}
//                       className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                       rows="2"
//                       placeholder="Describe the alert"
//                     />
//                   </div>

//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700">Type *</label>
//                       <select
//                         value={formData.type}
//                         onChange={(e) => setFormData({...formData, type: e.target.value, sub_type: ''})}
//                         className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                       >
//                         <option value="performance">Performance</option>
//                         <option value="maintenance">Maintenance</option>
//                         <option value="safety">Safety</option>
//                         <option value="system">System</option>
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700">Sub Type</label>
//                       <select
//                         value={formData.sub_type}
//                         onChange={(e) => setFormData({...formData, sub_type: e.target.value})}
//                         className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                       >
//                         <option value="">Select Sub Type</option>
//                         {getSubTypeOptions(formData.type).map((option) => (
//                           <option key={option.value} value={option.value}>
//                             {option.label}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-gray-700">Severity *</label>
//                       <select
//                         value={formData.severity}
//                         onChange={(e) => setFormData({...formData, severity: e.target.value})}
//                         className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                       >
//                         <option value="info">Info</option>
//                         <option value="warning">Warning</option>
//                         <option value="error">Error</option>
//                         <option value="critical">Critical</option>
//                       </select>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-gray-700">Plant ID</label>
//                       <input
//                         type="text"
//                         value={formData.plant_id}
//                         onChange={(e) => setFormData({...formData, plant_id: e.target.value})}
//                         className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                         placeholder="e.g., SP50KW"
//                       />
//                     </div>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700">Equipment ID</label>
//                     <select
//                       value={formData.equipment_id}
//                       onChange={(e) => setFormData({...formData, equipment_id: e.target.value})}
//                       className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
//                     >
//                       <option value="">Select Equipment</option>
//                       {getEquipmentOptions().map((equipmentId) => (
//                         <option key={equipmentId} value={equipmentId}>
//                           {equipmentId}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="flex items-center">
//                     <input
//                       type="checkbox"
//                       checked={formData.auto_resolve}
//                       onChange={(e) => setFormData({...formData, auto_resolve: e.target.checked})}
//                       className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
//                     />
//                     <label className="ml-2 block text-sm text-gray-700">
//                       Auto-resolve after timeout
//                     </label>
//                   </div>
//                 </div>
//                 <div className="flex justify-end space-x-3 mt-6">
//                   <button
//                     type="button"
//                     onClick={() => setShowCreateModal(false)}
//                     className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                   >
//                     {loading ? 'Creating...' : 'Create Alert'}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Assign Alert Modal */}
//       {showAssignModal && selectedAlert && (
//         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//           <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
//             <div className="mt-3">
//               <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Alert</h3>
//               <div className="mb-4 p-3 bg-gray-50 rounded">
//                 <h4 className="font-medium text-gray-900">{selectedAlert.title}</h4>
//                 <p className="text-sm text-gray-600">{selectedAlert.description}</p>
//                 <p className="text-sm text-gray-600">Equipment: {selectedAlert.equipment_id || 'N/A'}</p>
//                 <p className="text-sm text-gray-600">Severity: <span className="font-medium capitalize">{selectedAlert.severity}</span></p>
//                 <p className="text-sm text-gray-600">Status: <span className="font-medium capitalize">{selectedAlert.status}</span></p>
//               </div>
//               <form onSubmit={handleAssignAlert}>
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">Assign to Technician *</label>
                    
//                     {selectedAlert.assigned_to && (
//                       <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
//                         <p className="text-sm text-yellow-800">
//                           Currently assigned to: <strong>{getTechnicianName(selectedAlert.assigned_to)}</strong>
//                         </p>
//                       </div>
//                     )}
                    
//                     <select
//                       value={assignTo}
//                       onChange={(e) => setAssignTo(e.target.value)}
//                       className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
//                       required
//                     >
//                       <option value="">Select Technician</option>
//                       {technicians && technicians.length > 0 ? (
//                         technicians.map((tech) => (
//                           <option key={tech._id} value={tech._id}>
//                             {tech.profile?.first_name} {tech.profile?.last_name} ({tech.username})
//                           </option>
//                         ))
//                       ) : (
//                         <option value="" disabled>No technicians available</option>
//                       )}
//                     </select>
                    
//                     {!technicians || technicians.length === 0 && (
//                       <p className="mt-1 text-sm text-red-600">No technicians found in the system.</p>
//                     )}
//                   </div>
//                 </div>
//                 <div className="flex justify-end space-x-3 mt-6">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setShowAssignModal(false);
//                       setAssignTo('');
//                     }}
//                     className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     disabled={!assignTo || loading}
//                     className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
//                   >
//                     {loading ? 'Assigning...' : 'Assign'}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Resolve Alert Modal */}
//       {showResolveModal && selectedAlert && (
//         <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
//           <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
//             <div className="mt-3">
//               <h3 className="text-lg font-medium text-gray-900 mb-4">Resolve Alert</h3>
//               <div className="mb-4 p-3 bg-gray-50 rounded">
//                 <h4 className="font-medium text-gray-900">{selectedAlert.title}</h4>
//                 <p className="text-sm text-gray-600">{selectedAlert.description}</p>
//               </div>
//               <form onSubmit={handleResolveAlert}>
//                 <div className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Resolution Notes *
//                     </label>
//                     <textarea
//                       value={resolutionNotes}
//                       onChange={(e) => setResolutionNotes(e.target.value)}
//                       className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
//                       rows="4"
//                       placeholder="Describe how the issue was resolved..."
//                       required
//                     />
//                   </div>
//                 </div>
//                 <div className="flex justify-end space-x-3 mt-6">
//                   <button
//                     type="button"
//                     onClick={() => {
//                       setShowResolveModal(false);
//                       setResolutionNotes('');
//                     }}
//                     className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     type="submit"
//                     className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
//                   >
//                     Resolve Alert
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default AlertManagement;

import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { 
  createAlertStart,
  createAlertSuccess,
  createAlertFailure,
  updateAlertStart,
  updateAlertSuccess,
  updateAlertFailure,
  deleteAlertStart,
  deleteAlertSuccess,
  deleteAlertFailure,
  acknowledgeAlertStart,
  acknowledgeAlertSuccess,
  acknowledgeAlertFailure,
  resolveAlertStart,
  resolveAlertSuccess,
  resolveAlertFailure,
  assignAlertStart,
  assignAlertSuccess,
  assignAlertFailure
} from '../store/slices/alertSlice';
import { alertService } from '../services/alertService';
import { plantService } from '../services/plantService';

const AlertManagement = ({ alerts, technicians, userRole, currentUserId, canEdit = true }) => {
  const dispatch = useDispatch();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [assignTo, setAssignTo] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [plants, setPlants] = useState([]);
  const [plantsLoading, setPlantsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'performance',
    sub_type: '',
    severity: 'warning',
    plant_id: '',
    source: {
      system: 'manual',
      component: '',
      equipment_id: ''
    },
    equipment_id: '',
    auto_resolve: false
  });

  // Fetch plants when component mounts or create modal opens
  useEffect(() => {
    if (showCreateModal && plants.length === 0) {
      fetchPlants();
    }
  }, [showCreateModal]);

  // Fetch plants from API
  const fetchPlants = async () => {
    setPlantsLoading(true);
    try {
      const plantsData = await plantService.getPlants();
      // console.log(plantsData)
      setPlants(plantsData.plants || []);
    } catch (error) {
      console.error('Error fetching plants:', error);
      setPlants([]);
    } finally {
      setPlantsLoading(false);
    }
  };

  // Filter alerts based on user role
  const filteredAlerts = userRole === 'technician' 
    ? alerts.filter(alert => {
        // Handle both string and object formats for assigned_to
        // const assignedToId = typeof alert.assigned_to === 'object' 
        //   ? alert.assigned_to?._id 
        //   : alert.assigned_to;
          
        const assignedToId = alert.assigned_to
        // console.log("alert: ",assignedToId)
        return JSON.stringify(assignedToId) === currentUserId;
      })
    : alerts;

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

  // Get plant name by ID
  const getPlantName = (code) => {
    // console.log("Code: " + code)
    if (!code) return 'Unknown Plant';
    const plant = plants?.find((p) => p.code === code);
    // console.log("plant: " + plant)
    return plant ? `${plant.code} - ${plant.name || 'Unnamed Plant'}` : code;
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      dispatch(createAlertStart());
      
      // Prepare data according to your database schema
      const alertData = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        sub_type: formData.sub_type || getDefaultSubType(formData.type),
        severity: formData.severity,
        plant_id: formData.plant_id,
        source: {
          system: formData.source.system,
          component: formData.source.component,
          equipment_id: formData.equipment_id
        },
        equipment_id: formData.equipment_id,
        status: 'active',
        auto_resolve: formData.auto_resolve,
        threshold: {
          min: formData.type === 'performance' ? 0 : null,
          max: formData.type === 'performance' ? 100 : null
        },
        current_values: {
          value: formData.type === 'performance' ? 50 : null,
          unit: formData.type === 'performance' ? '%' : null
        }
      };

      // console.log('Creating alert with data:', alertData);
      
      const response = await alertService.createAlert(alertData);
      dispatch(createAlertSuccess(response));
      
      setShowCreateModal(false);
      setFormData({
        title: '', 
        description: '', 
        type: 'performance', 
        sub_type: '',
        severity: 'warning', 
        plant_id: '',
        source: { 
          system: 'manual', 
          component: '', 
          equipment_id: '' 
        },
        equipment_id: '',
        auto_resolve: false
      });
    } catch (error) {
      console.error('Error creating alert:', error);
      dispatch(createAlertFailure(error.message));
      alert(`Failed to create alert: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultSubType = (type) => {
    const subTypes = {
      performance: 'efficiency_drop',
      maintenance: 'preventive_due',
      safety: 'safety_violation',
      system: 'system_error'
    };
    return subTypes[type] || 'general';
  };

  const getSubTypeOptions = (type) => {
    const subTypeMap = {
      performance: [
        { value: 'temperature_high', label: 'High Temperature' },
        { value: 'efficiency_drop', label: 'Efficiency Drop' },
        { value: 'voltage_fluctuation', label: 'Voltage Fluctuation' },
        { value: 'power_output_low', label: 'Low Power Output' }
      ],
      maintenance: [
        { value: 'preventive_due', label: 'Preventive Maintenance Due' },
        { value: 'corrective_needed', label: 'Corrective Maintenance Needed' },
        { value: 'inspection_due', label: 'Inspection Due' },
        { value: 'cleaning_due', label: 'Cleaning Due' }
      ],
      safety: [
        { value: 'safety_violation', label: 'Safety Violation' },
        { value: 'emergency_stop', label: 'Emergency Stop' },
        { value: 'fire_risk', label: 'Fire Risk' },
        { value: 'electrical_hazard', label: 'Electrical Hazard' }
      ],
      system: [
        { value: 'system_error', label: 'System Error' },
        { value: 'communication_loss', label: 'Communication Loss' },
        { value: 'sensor_failure', label: 'Sensor Failure' },
        { value: 'data_anomaly', label: 'Data Anomaly' }
      ]
    };
    return subTypeMap[type] || [];
  };

  // Get equipment options based on selected plant
  const getEquipmentOptions = () => {
    if (!formData.plant_id) {
      return [
        'INVT-1', 'INVT-2', 'A1-ALL', 'A2-ALL', 'B1-ALL', 
        'TRF-1', 'TRF-2', 'MON-1', 'MON-2', 'BAT-1', 'BAT-2'
      ];
    }

    // Filter equipment based on selected plant
    const plantSpecificEquipment = {
      'SP50KW': ['INVT-1', 'INVT-2', 'A1-ALL', 'A2-ALL', 'MON-1'],
      'PLANT001': ['INV001', 'TRF-1', 'B1-ALL', 'MON-2'],
      'PLANT002': ['BAT-1', 'BAT-2', 'TRF-2', 'SWG-1']
    };

    return plantSpecificEquipment[formData.plant_id] || [
      'INVT-1', 'INVT-2', 'A1-ALL', 'A2-ALL', 'B1-ALL'
    ];
  };

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      dispatch(acknowledgeAlertStart());
      const response = await alertService.acknowledgeAlert(alertId);
      dispatch(acknowledgeAlertSuccess(response));
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      dispatch(acknowledgeAlertFailure(error.message));
    }
  };

  const handleResolveAlert = async (e) => {
    e.preventDefault();
    if (!resolutionNotes.trim()) {
      alert('Please provide resolution notes');
      return;
    }

    try {
      dispatch(resolveAlertStart());
      const response = await alertService.resolveAlert(selectedAlert._id, {
        resolution_notes: resolutionNotes,
        action_taken: 'Manual resolution by user'
      });
      dispatch(resolveAlertSuccess(response));
      setShowResolveModal(false);
      setSelectedAlert(null);
      setResolutionNotes('');
    } catch (error) {
      console.error('Error resolving alert:', error);
      dispatch(resolveAlertFailure(error.message));
    }
  };

  const handleAssignAlert = async (e) => {
    e.preventDefault();
    if (!assignTo) {
      alert('Please select a technician');
      return;
    }
    
    setLoading(true);
    try {
      dispatch(assignAlertStart());
      // console.log("assignTo: " + assignTo)
      
      console.log('🔄 Assigning alert:', selectedAlert._id, 'to technician:', assignTo);
      
      const updateData = {
        assigned_to: assignTo,
        status: selectedAlert.status === "active" ? 'acknowledged' : selectedAlert.status
      };
      
      console.log("updateData: ", updateData)
      const response = await alertService.assignAlert(selectedAlert._id, updateData);
      console.log('✅ Assignment response:', response);
      
      // Handle different response structures
      if (response && (response.alert || response._id)) {
        dispatch(assignAlertSuccess(response));
      } else {
        // Fallback: create success action with expected data
        dispatch(assignAlertSuccess({
          _id: selectedAlert._id,
          ...selectedAlert,
          assigned_to: assignTo,
          status: selectedAlert.status === 'active' ? 'acknowledged' : selectedAlert.status
        }));
      }
      
      setShowAssignModal(false);
      setSelectedAlert(null);
      setAssignTo('');
      
    } catch (error) {
      console.error('❌ Error assigning alert:', error);
      dispatch(assignAlertFailure(error.message));
      alert(`Failed to assign alert: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignAlert = async (alertId) => {
    if (window.confirm('Are you sure you want to unassign this alert?')) {
      try {
        dispatch(updateAlertStart());
        
        const updateData = {
          assigned_to: null
        };
        
        const response = await alertService.updateAlert(alertId, updateData);
        dispatch(updateAlertSuccess(response));
        
      } catch (error) {
        console.error('Error unassigning alert:', error);
        dispatch(updateAlertFailure(error.message));
      }
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (window.confirm('Are you sure you want to delete this alert?')) {
      try {
        dispatch(deleteAlertStart());
        await alertService.deleteAlert(alertId);
        dispatch(deleteAlertSuccess(alertId));
      } catch (error) {
        console.error('Error deleting alert:', error);
        dispatch(deleteAlertFailure(error.message));
      }
    }
  };

  const openAssignModal = (alert) => {
    setSelectedAlert(alert);
    
    // Handle both string and object formats for assigned_to
    const currentAssigneeId = typeof alert.assigned_to === 'object' 
      ? alert.assigned_to?._id 
      : alert.assigned_to;
    
    setAssignTo(currentAssigneeId || '');
    setShowAssignModal(true);
  };

  const openResolveModal = (alert) => {
    setSelectedAlert(alert);
    setResolutionNotes('');
    setShowResolveModal(true);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border border-red-200';
      case 'error': return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'info': return 'bg-blue-100 text-blue-800 border border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-red-100 text-red-800 border border-red-200';
      case 'acknowledged': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'resolved': return 'bg-green-100 text-green-800 border border-green-200';
      case 'dismissed': return 'bg-gray-100 text-gray-800 border border-gray-200';
      case 'escalated': return 'bg-purple-100 text-purple-800 border border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Alert Management</h2>
          {canEdit && userRole !== 'technician' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              + Create Alert
            </button>
          )}
        </div>
      </div>

      {/* Alerts Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Alert
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Severity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Triggered
              </th>
              {canEdit && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAlerts?.length > 0 ? (
              filteredAlerts.map((alert) => (
                <tr key={alert._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                    <div className="text-sm text-gray-500">{alert.description}</div>
                    <div className="text-xs text-gray-400 capitalize">{alert.type} • {alert.sub_type?.replace('_', ' ')}</div>
                  </td>
                  {/* <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{alert.equipment_id || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{console.log(alert.source.plant_id)}{getPlantName(alert?.source?.plant_id)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {getTechnicianName(alert.assigned_to)}
                    </div>
                    {!alert.assigned_to && (
                      <div className="text-xs text-yellow-600">Not assigned</div>
                    )}
                  </td> */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(alert.status)}`}>
                      {alert.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {alert.triggered_at ? new Date(alert.triggered_at).toLocaleDateString() : 'N/A'}
                    <div className="text-xs text-gray-400">
                      {alert.triggered_at ? new Date(alert.triggered_at).toLocaleTimeString() : ''}
                    </div>
                  </td>
                  {canEdit && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {userRole === 'technician' ? (
                        <div className="space-x-2">
                          {alert.status === 'active' && (
                            <button
                              onClick={() => handleAcknowledgeAlert(alert._id)}
                              className="text-yellow-600 hover:text-yellow-900 text-xs px-2 py-1 border border-yellow-200 rounded hover:bg-yellow-50"
                            >
                              Acknowledge
                            </button>
                          )}
                          {(alert.status === 'active' || alert.status === 'acknowledged') && (
                            <button
                              onClick={() => openResolveModal(alert)}
                              className="text-green-600 hover:text-green-900 text-xs px-2 py-1 border border-green-200 rounded hover:bg-green-50"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          {alert.status !== 'resolved' && alert.status !== 'dismissed' && (
                            <>
                              <button
                                onClick={() => openAssignModal(alert)}
                                className="text-blue-600 hover:text-blue-900 text-xs px-2 py-1 border border-blue-200 rounded hover:bg-blue-50"
                              >
                                {alert.assigned_to ? 'Reassign' : 'Assign'}
                              </button>
                              {alert.assigned_to && (
                                <button
                                  onClick={() => handleUnassignAlert(alert._id)}
                                  className="text-orange-600 hover:text-orange-900 text-xs px-2 py-1 border border-orange-200 rounded hover:bg-orange-50"
                                >
                                  Unassign
                                </button>
                              )}
                              {alert.status === 'active' && (
                                <button
                                  onClick={() => handleAcknowledgeAlert(alert._id)}
                                  className="text-yellow-600 hover:text-yellow-900 text-xs px-2 py-1 border border-yellow-200 rounded hover:bg-yellow-50"
                                >
                                  Ack
                                </button>
                              )}
                            </>
                          )}
                          <button
                            onClick={() => handleDeleteAlert(alert._id)}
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
                    ? 'No alerts assigned to you.'
                    : 'No alerts found.'
                  }
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Alert Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create Alert</h3>
              <form onSubmit={handleCreateAlert}>
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      placeholder="Enter alert title"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      rows="2"
                      placeholder="Describe the alert"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Type *</label>
                      <select
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value, sub_type: ''})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      >
                        <option value="performance">Performance</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="safety">Safety</option>
                        <option value="system">System</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Sub Type</label>
                      <select
                        value={formData.sub_type}
                        onChange={(e) => setFormData({...formData, sub_type: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      >
                        <option value="">Select Sub Type</option>
                        {getSubTypeOptions(formData.type).map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Severity *</label>
                      <select
                        value={formData.severity}
                        onChange={(e) => setFormData({...formData, severity: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="error">Error</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Plant *</label>
                      <select
                        required
                        value={formData.plant_id}
                        onChange={(e) => setFormData({
                          ...formData, 
                          plant_id: e.target.value,
                          equipment_id: '' // Reset equipment when plant changes
                        })}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                        disabled={plantsLoading}
                      >
                        <option value="">Select Plant</option>
                        {plantsLoading ? (
                          <option value="" disabled>Loading plants...</option>
                        ) : plants.length > 0 ? (
                          plants.map((plant) => (
                            <option key={plant._id} value={plant.code}> 
                              {plant.code} - {plant.name}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>No plants available</option>
                        )}
                      </select>
                      {plantsLoading && (
                        <p className="mt-1 text-xs text-gray-500">Loading plants...</p>
                      )}
                      {!plantsLoading && plants.length === 0 && (
                        <p className="mt-1 text-xs text-red-500">No plants found. Please check if plants are configured.</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Equipment</label>
                    <select
                      value={formData.equipment_id}
                      onChange={(e) => setFormData({...formData, equipment_id: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-red-500 focus:border-red-500"
                      disabled={!formData.plant_id}
                    >
                      <option value="">{formData.plant_id ? 'Select Equipment' : 'Select Plant First'}</option>
                      {getEquipmentOptions().map((equipmentId) => (
                        <option key={equipmentId} value={equipmentId}>
                          {equipmentId}
                        </option>
                      ))}
                    </select>
                    {!formData.plant_id && (
                      <p className="mt-1 text-xs text-gray-500">Please select a plant first to see available equipment</p>
                    )}
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.auto_resolve}
                      onChange={(e) => setFormData({...formData, auto_resolve: e.target.checked})}
                      className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                    />
                    <label className="ml-2 block text-sm text-gray-700">
                      Auto-resolve after timeout
                    </label>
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
                    disabled={loading || !formData.plant_id}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Creating...' : 'Create Alert'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Assign Alert Modal */}
      {showAssignModal && selectedAlert && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Alert</h3>
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-900">{selectedAlert.title}</h4>
                <p className="text-sm text-gray-600">{selectedAlert.description}</p>
                <p className="text-sm text-gray-600">Equipment: {selectedAlert.equipment_id || 'N/A'}</p>
                <p className="text-sm text-gray-600">Plant: {getPlantName(selectedAlert?.plant_id)}</p>
                <p className="text-sm text-gray-600">Severity: <span className="font-medium capitalize">{selectedAlert.severity}</span></p>
                <p className="text-sm text-gray-600">Status: <span className="font-medium capitalize">{selectedAlert.status}</span></p>
              </div>
              <form onSubmit={handleAssignAlert}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assign to Technician *</label>
                    
                    {selectedAlert.assigned_to && (
                      <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                        <p className="text-sm text-yellow-800">
                          Currently assigned to: <strong>{getTechnicianName(selectedAlert.assigned_to)}</strong>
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

      {/* Resolve Alert Modal */}
      {showResolveModal && selectedAlert && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Resolve Alert</h3>
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-gray-900">{selectedAlert.title}</h4>
                <p className="text-sm text-gray-600">{selectedAlert.description}</p>
                <p className="text-sm text-gray-600">Plant: {getPlantName(selectedAlert?.source?.plant_id)}</p>
              </div>
              <form onSubmit={handleResolveAlert}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resolution Notes *
                    </label>
                    <textarea
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                      rows="4"
                      placeholder="Describe how the issue was resolved..."
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowResolveModal(false);
                      setResolutionNotes('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                  >
                    Resolve Alert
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

export default AlertManagement;