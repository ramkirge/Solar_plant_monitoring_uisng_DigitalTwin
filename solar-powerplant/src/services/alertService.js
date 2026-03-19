import api from './api';

export const alertService = {
  // Get all alerts with filters
  getAlerts: async () => {
    const response = await api.get('/alerts', );
    return response.data;
  },

  // Get alert by ID
  getAlert: async (id) => {
    const response = await api.get(`/alerts/${id}`);
    return response.data;
  },

  // Create alert
  createAlert: async (alertData) => {
    const response = await api.post('/alerts', alertData);
    return response.data;
  },

  // Update alert
  updateAlert: async (id, alertData) => {
    const response = await api.put(`/alerts/${id}`, alertData);
    return response.data;
  },

  // Acknowledge alert
  acknowledgeAlert: async (id, notes = '') => {
    const response = await api.patch(`/alerts/${id}/acknowledge`, { notes });
    return response.data;
  },

  // Resolve alert
  resolveAlert: async (id, resolutionData) => {
    const response = await api.patch(`/alerts/${id}/resolve`, resolutionData);
    return response.data;
  },

  // Dismiss alert
  dismissAlert: async (id, notes = '') => {
    const response = await api.patch(`/alerts/${id}/dismiss`, { notes });
    return response.data;
  },

  // Assign alert to user
  assignAlert: async (id, assignedTo) => {
    const response = await api.patch(`/alerts/${id}/assign`, { assigned_to: assignedTo });
    return response.data;
  },

  // Escalate alert
  escalateAlert: async (id) => {
    const response = await api.patch(`/alerts/${id}/escalate`);
    return response.data;
  },

  // Get alert statistics
  getAlertStats: async () => {
    const response = await api.get('/alerts/stats');
    return response.data;
  },

  // Get critical alerts
  getCriticalAlerts: async () => {
    const response = await api.get('/alerts/critical');
    return response.data;
  },

  // Get alerts for dashboard
  getDashboardAlerts: async (params = {}) => {
    const response = await api.get('/alerts/dashboard', { params });
    return response.data;
  },

  // Delete alert
  deleteAlert: async (id) => {
    const response = await api.delete(`/alerts/${id}`);
    return response.data;
  },

  // Get active alerts count for badge
  getActiveAlertsCount: async () => {
    const response = await api.get('/alerts', {
      params: { 
        limit: 1, 
        status: 'active',
        show_resolved: 'false'
      }
    });
    return response.data.pagination?.total || 0;
  }
};