import api from './api';

export const userService = {
  // Get all users with pagination and filters
  getUsers: async () => {
    const response = await api.get('/users', );
    return response.data;
  },

  // Get user by ID
  getUser: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Create user
  createUser: async (userData) => {
    const response = await api.post('/users/create', userData);
    return response.data;
  },

  // Update user
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Get all technicians
  getTechnicians: async () => {
    const response = await api.get('/users/technicians');
    return response.data;
  },

  // Get all operators
  getOperators: async () => {
    const response = await api.get('/users/operators');
    return response.data;
  },

  // Get available technicians (with availability status)
  getAvailableTechnicians: async () => {
    const response = await api.get('/users/technicians');
    if (response.data.technicians) {
      return response.data.technicians.filter(
        tech => tech.technician_info?.availability === 'available'
      );
    }
    return [];
  }
};