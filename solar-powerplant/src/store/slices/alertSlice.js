import { createSlice } from '@reduxjs/toolkit';

const alertSlice = createSlice({
  name: 'alerts',
  initialState: {
    alerts: [],
    currentAlert: null,
    loading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 20,
      total: 0,
      pages: 0
    },
    filters: {
      status: '',
      severity: '',
      type: '',
      plant_id: '',
      equipment_id: ''
    },
    stats: null,
    criticalAlerts: [],
    dashboardAlerts: []
  },
  reducers: {
    // Alerts list actions
    fetchAlertsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAlertsSuccess: (state, action) => {
      state.loading = false;
      state.alerts = action.payload.alerts;
      state.pagination = action.payload.pagination;
      state.error = null;
    },
    fetchAlertsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Single alert actions
    fetchAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAlertSuccess: (state, action) => {
      state.loading = false;
      state.currentAlert = action.payload.alert;
      state.error = null;
    },
    fetchAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Alert management actions
    createAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createAlertSuccess: (state, action) => {
      state.loading = false;
      state.alerts.unshift(action.payload.alert);
      state.error = null;
    },
    createAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    updateAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateAlertSuccess: (state, action) => {
      state.loading = false;
      const index = state.alerts.findIndex(alert => alert._id === action.payload.alert._id);
      if (index !== -1) {
        state.alerts[index] = action.payload.alert;
      }
      if (state.currentAlert && state.currentAlert._id === action.payload.alert._id) {
        state.currentAlert = action.payload.alert;
      }
      state.error = null;
    },
    updateAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Alert action operations
    acknowledgeAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    acknowledgeAlertSuccess: (state, action) => {
      state.loading = false;
      const index = state.alerts.findIndex(alert => alert._id === action.payload.alert._id);
      if (index !== -1) {
        state.alerts[index] = action.payload.alert;
      }
      if (state.currentAlert && state.currentAlert._id === action.payload.alert._id) {
        state.currentAlert = action.payload.alert;
      }
      state.error = null;
    },
    acknowledgeAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    resolveAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    resolveAlertSuccess: (state, action) => {
      state.loading = false;
      const index = state.alerts.findIndex(alert => alert._id === action.payload.alert._id);
      if (index !== -1) {
        state.alerts[index] = action.payload.alert;
      }
      if (state.currentAlert && state.currentAlert._id === action.payload.alert._id) {
        state.currentAlert = action.payload.alert;
      }
      state.error = null;
    },
    resolveAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    assignAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    assignAlertSuccess: (state, action) => {
      state.loading = false;
      const index = state.alerts.findIndex(alert => alert._id === action.payload.alert._id);
      if (index !== -1) {
        state.alerts[index] = action.payload.alert;
      }
      if (state.currentAlert && state.currentAlert._id === action.payload.alert._id) {
        state.currentAlert = action.payload.alert;
      }
      state.error = null;
    },
    assignAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    deleteAlertStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteAlertSuccess: (state, action) => {
      state.loading = false;
      state.alerts = state.alerts.filter(alert => alert._id !== action.payload);
      state.error = null;
    },
    deleteAlertFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Special data actions
    fetchAlertStatsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAlertStatsSuccess: (state, action) => {
      state.loading = false;
      state.stats = action.payload.stats;
      state.error = null;
    },
    fetchAlertStatsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    fetchCriticalAlertsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCriticalAlertsSuccess: (state, action) => {
      state.loading = false;
      state.criticalAlerts = action.payload.alerts;
      state.error = null;
    },
    fetchCriticalAlertsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    fetchDashboardAlertsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDashboardAlertsSuccess: (state, action) => {
      state.loading = false;
      state.dashboardAlerts = action.payload.alerts;
      state.error = null;
    },
    fetchDashboardAlertsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Filter actions
    setAlertFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearAlertFilters: (state) => {
      state.filters = {
        status: '',
        severity: '',
        type: '',
        plant_id: '',
        equipment_id: ''
      };
    },
    
    // Clear actions
    clearCurrentAlert: (state) => {
      state.currentAlert = null;
    },
    clearAlertError: (state) => {
      state.error = null;
    }
  },
});

export const {
  fetchAlertsStart,
  fetchAlertsSuccess,
  fetchAlertsFailure,
  fetchAlertStart,
  fetchAlertSuccess,
  fetchAlertFailure,
  createAlertStart,
  createAlertSuccess,
  createAlertFailure,
  updateAlertStart,
  updateAlertSuccess,
  updateAlertFailure,
  acknowledgeAlertStart,
  acknowledgeAlertSuccess,
  acknowledgeAlertFailure,
  resolveAlertStart,
  resolveAlertSuccess,
  resolveAlertFailure,
  assignAlertStart,
  assignAlertSuccess,
  assignAlertFailure,
  deleteAlertStart,
  deleteAlertSuccess,
  deleteAlertFailure,
  fetchAlertStatsStart,
  fetchAlertStatsSuccess,
  fetchAlertStatsFailure,
  fetchCriticalAlertsStart,
  fetchCriticalAlertsSuccess,
  fetchCriticalAlertsFailure,
  fetchDashboardAlertsStart,
  fetchDashboardAlertsSuccess,
  fetchDashboardAlertsFailure,
  setAlertFilters,
  clearAlertFilters,
  clearCurrentAlert,
  clearAlertError
} = alertSlice.actions;

export default alertSlice.reducer;