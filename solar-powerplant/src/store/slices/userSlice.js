import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'users',
  initialState: {
    users: [],
    currentUser: null,
    technicians: [],
    operators: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      limit: 10,
      total: 0,
      pages: 0
    },
    filters: {
      role: '',
      search: ''
    }
  },
  reducers: {
    // Users list actions
    fetchUsersStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchUsersSuccess: (state, action) => {
      state.loading = false;
      state.users = action.payload.users;
      state.pagination = action.payload.pagination;
      state.error = null;
    },
    fetchUsersFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Single user actions
    fetchUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchUserSuccess: (state, action) => {
      state.loading = false;
      state.currentUser = action.payload.user;
      state.error = null;
    },
    fetchUserFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // User management actions
    createUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    createUserSuccess: (state, action) => {
      state.loading = false;
      state.users.unshift(action.payload.user);
      state.error = null;
    },
    createUserFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    updateUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    updateUserSuccess: (state, action) => {
      state.loading = false;
      const index = state.users.findIndex(user => user._id === action.payload.user._id);
      if (index !== -1) {
        state.users[index] = action.payload.user;
      }
      if (state.currentUser && state.currentUser._id === action.payload.user._id) {
        state.currentUser = action.payload.user;
      }
      state.error = null;
    },
    updateUserFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    deleteUserStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteUserSuccess: (state, action) => {
      state.loading = false;
      state.users = state.users.filter(user => user._id !== action.payload);
      state.error = null;
    },
    deleteUserFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Special user lists
    fetchTechniciansStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchTechniciansSuccess: (state, action) => {
      state.loading = false;
      state.technicians = action.payload.technicians || action.payload.data;
      state.error = null;
    },
    fetchTechniciansFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    fetchOperatorsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchOperatorsSuccess: (state, action) => {
      state.loading = false;
      state.operators = action.payload.data || action.payload.operators;
      state.error = null;
    },
    fetchOperatorsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    
    // Filter actions
    setUserFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearUserFilters: (state) => {
      state.filters = { role: '', search: '' };
    },
    
    // Clear actions
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
    clearUserError: (state) => {
      state.error = null;
    }
  },
});

export const {
  fetchUsersStart,
  fetchUsersSuccess,
  fetchUsersFailure,
  fetchUserStart,
  fetchUserSuccess,
  fetchUserFailure,
  createUserStart,
  createUserSuccess,
  createUserFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  fetchTechniciansStart,
  fetchTechniciansSuccess,
  fetchTechniciansFailure,
  fetchOperatorsStart,
  fetchOperatorsSuccess,
  fetchOperatorsFailure,
  setUserFilters,
  clearUserFilters,
  clearCurrentUser,
  clearUserError
} = userSlice.actions;

export default userSlice.reducer;