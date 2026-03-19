import api from './api';

export const plantService = {
  // Get all plants with pagination and filters
  getPlants: async () => {
    const response = await api.get('/plants', );
    return response.data;
  },

  // Get plant by ID
  getPlant: async (id) => {
    const response = await api.get(`/plants/${id}`);
    return response.data;
  },

  // Create new plant
  createPlant: async (plantData) => {
    const response = await api.post('/plants', plantData);
    return response.data;
  },

  // Update plant
  updatePlant: async (id, plantData) => {
    const response = await api.put(`/plants/${id}`, plantData);
    return response.data;
  },

  // Delete plant
  deletePlant: async (id) => {
    const response = await api.delete(`/plants/${id}`);
    return response.data;
  },

  // Authorize user for plant access
  authorizeUser: async (plantId, userData) => {
    const response = await api.post(`/plants/${plantId}/authorize-user`, userData);
    return response.data;
  },

  // Remove user authorization from plant
  removeAuthorizedUser: async (plantId, userId) => {
    const response = await api.delete(`/plants/${plantId}/authorize-user/${userId}`);
    return response.data;
  },

  // Get plant statistics
  getPlantStats: async () => {
    const response = await api.get('/plants/stats');
    return response.data;
  },

  // Get plants for dashboard (limited data)
  getDashboardPlants: async () => {
    const response = await api.get('/plants', { 
      params: { limit: 5, page: 1 } 
    });
    return response.data;
  }
};