import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import plantSlice from './slices/plantSlice';
import maintenanceSlice from './slices/maintenanceSlice';
import alertSlice from './slices/alertSlice';
import userSlice from './slices/userSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    plants: plantSlice,
    maintenance: maintenanceSlice,
    alerts: alertSlice,
    users: userSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;