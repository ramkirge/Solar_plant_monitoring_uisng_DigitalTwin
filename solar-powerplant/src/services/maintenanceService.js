import api from './api';

export const maintenanceService = {
  // Get all maintenance records with filters
  getMaintenanceRecords: async () => {
    const response = await api.get('/maintenance', );
    return response.data;
  },

  // Get maintenance record by ID
  getMaintenanceRecord: async (id) => {
    const response = await api.get(`/maintenance/${id}`);
    return response.data;
  },

  // Create maintenance record
  createMaintenance: async (maintenanceData) => {
    const response = await api.post('/maintenance', maintenanceData);
    return response.data;
  },

  // Update maintenance record
  updateMaintenance: async (id, maintenanceData) => {
    const response = await api.put(`/maintenance/${id}`, maintenanceData);
    return response.data;
  },

  // Update maintenance status only
  updateMaintenanceStatus: async (id, statusData) => {
    const response = await api.patch(`/maintenance/${id}/status`, statusData);
    return response.data;
  },

  // Delete maintenance record
  deleteMaintenance: async (id) => {
    const response = await api.delete(`/maintenance/${id}`);
    return response.data;
  },

  // Get maintenance statistics
  getMaintenanceStats: async (params = {}) => {
    const response = await api.get('/maintenance/stats', { params });
    return response.data;
  },

  // Get overdue maintenance records
  getOverdueMaintenance: async () => {
    const response = await api.get('/maintenance/overdue');
    return response.data;
  },

  // Get maintenance for specific technician
  getTechnicianMaintenance: async (technicianId, params = {}) => {
    const response = await api.get('/maintenance', {
      params: {
        ...params,
        assigned_technician: technicianId
      }
    });
    return response.data;
  }
};