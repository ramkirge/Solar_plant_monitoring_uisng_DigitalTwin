import { createSlice } from '@reduxjs/toolkit';

const plantSlice = createSlice({
  name: 'plants',
  initialState: {
    plants: [],
    currentPlant: null,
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
      search: ''
    }
  },
  reducers: {
    // Plants list actions
    fetchPlantsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchPlantsSuccess: (state, action) => {
      state.loading = false;
      state.plants = action.payload.plants;
      state.pagination = action.payload.pagination;
      state.error = null;
    },
    fetchPlantsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Single plant actions
    fetchPlantStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchPlantSuccess: (state, action) => {
      state.loading = false;
      state.currentPlant = action.payload.plant;
      state.error = null;
    },
    fetchPlantFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Plant management actions
    createPlantStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createPlantSuccess: (state, action) => {
      state.loading = false;
      state.plants.unshift(action.payload.plant);
      state.error = null;
    },
    createPlantFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    updatePlantStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updatePlantSuccess: (state, action) => {
      state.loading = false;
      const index = state.plants.findIndex(plant => plant._id === action.payload.plant._id);
      if (index !== -1) {
        state.plants[index] = action.payload.plant;
      }
      if (state.currentPlant && state.currentPlant._id === action.payload.plant._id) {
        state.currentPlant = action.payload.plant;
      }
      state.error = null;
    },
    updatePlantFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    deletePlantStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deletePlantSuccess: (state, action) => {
      state.loading = false;
      state.plants = state.plants.filter(plant => plant._id !== action.payload);
      state.error = null;
    },
    deletePlantFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Filter actions
    setPlantFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearPlantFilters: (state) => {
      state.filters = { status: '', search: '' };
    },
    
    // Clear actions
    clearCurrentPlant: (state) => {
      state.currentPlant = null;
    },
    clearPlantError: (state) => {
      state.error = null;
    }
  },
});

export const {
  fetchPlantsStart,
  fetchPlantsSuccess,
  fetchPlantsFailure,
  fetchPlantStart,
  fetchPlantSuccess,
  fetchPlantFailure,
  createPlantStart,
  createPlantSuccess,
  createPlantFailure,
  updatePlantStart,
  updatePlantSuccess,
  updatePlantFailure,
  deletePlantStart,
  deletePlantSuccess,
  deletePlantFailure,
  setPlantFilters,
  clearPlantFilters,
  clearCurrentPlant,
  clearPlantError
} = plantSlice.actions;

export default plantSlice.reducer;