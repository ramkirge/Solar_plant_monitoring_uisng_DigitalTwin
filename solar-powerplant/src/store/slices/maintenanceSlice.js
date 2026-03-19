import { createSlice } from '@reduxjs/toolkit';

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState: {
    maintenance: [],
    currentMaintenance: null,
    loading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      pages: 0
    },
    filters: {
      status: '',
      equipment_type: '',
      plant_id: '',
      priority: '',
      maintenance_type: ''
    },
    stats: null,
    overdue: []
  },
  reducers: {
    // Maintenance list actions
    fetchMaintenanceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMaintenanceSuccess: (state, action) => {
      state.loading = false;
      state.maintenance = action.payload.maintenance;
      state.pagination = action.payload.pagination;
      state.error = null;
    },
    fetchMaintenanceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Single maintenance actions
    fetchMaintenanceRecordStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMaintenanceRecordSuccess: (state, action) => {
      state.loading = false;
      state.currentMaintenance = action.payload.maintenance;
      state.error = null;
    },
    fetchMaintenanceRecordFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Maintenance management actions
    createMaintenanceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createMaintenanceSuccess: (state, action) => {
      state.loading = false;
      state.maintenance.unshift(action.payload.maintenance);
      state.error = null;
    },
    createMaintenanceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    updateMaintenanceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateMaintenanceSuccess: (state, action) => {
      state.loading = false;
      const index = state.maintenance.findIndex(m => m._id === action.payload.maintenance._id);
      if (index !== -1) {
        state.maintenance[index] = action.payload.maintenance;
      }
      if (state.currentMaintenance && state.currentMaintenance._id === action.payload.maintenance._id) {
        state.currentMaintenance = action.payload.maintenance;
      }
      state.error = null;
    },
    updateMaintenanceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    updateMaintenanceStatusStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateMaintenanceStatusSuccess: (state, action) => {
      state.loading = false;
      const index = state.maintenance.findIndex(m => m._id === action.payload.maintenance._id);
      if (index !== -1) {
        state.maintenance[index] = action.payload.maintenance;
      }
      if (state.currentMaintenance && state.currentMaintenance._id === action.payload.maintenance._id) {
        state.currentMaintenance = action.payload.maintenance;
      }
      state.error = null;
    },
    updateMaintenanceStatusFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    deleteMaintenanceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteMaintenanceSuccess: (state, action) => {
      state.loading = false;
      state.maintenance = state.maintenance.filter(m => m._id !== action.payload);
      state.error = null;
    },
    deleteMaintenanceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Stats and special data
    fetchMaintenanceStatsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchMaintenanceStatsSuccess: (state, action) => {
      state.loading = false;
      state.stats = action.payload.stats;
      state.error = null;
    },
    fetchMaintenanceStatsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    fetchOverdueMaintenanceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchOverdueMaintenanceSuccess: (state, action) => {
      state.loading = false;
      state.overdue = action.payload.overdue;
      state.error = null;
    },
    fetchOverdueMaintenanceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Filter actions
    setMaintenanceFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearMaintenanceFilters: (state) => {
      state.filters = {
        status: '',
        equipment_type: '',
        plant_id: '',
        priority: '',
        maintenance_type: ''
      };
    },
    
    // Clear actions
    clearCurrentMaintenance: (state) => {
      state.currentMaintenance = null;
    },
    clearMaintenanceError: (state) => {
      state.error = null;
    }
  },
});

export const {
  fetchMaintenanceStart,
  fetchMaintenanceSuccess,
  fetchMaintenanceFailure,
  fetchMaintenanceRecordStart,
  fetchMaintenanceRecordSuccess,
  fetchMaintenanceRecordFailure,
  createMaintenanceStart,
  createMaintenanceSuccess,
  createMaintenanceFailure,
  updateMaintenanceStart,
  updateMaintenanceSuccess,
  updateMaintenanceFailure,
  updateMaintenanceStatusStart,
  updateMaintenanceStatusSuccess,
  updateMaintenanceStatusFailure,
  deleteMaintenanceStart,
  deleteMaintenanceSuccess,
  deleteMaintenanceFailure,
  fetchMaintenanceStatsStart,
  fetchMaintenanceStatsSuccess,
  fetchMaintenanceStatsFailure,
  fetchOverdueMaintenanceStart,
  fetchOverdueMaintenanceSuccess,
  fetchOverdueMaintenanceFailure,
  setMaintenanceFilters,
  clearMaintenanceFilters,
  clearCurrentMaintenance,
  clearMaintenanceError
} = maintenanceSlice.actions;

export default maintenanceSlice.reducer;