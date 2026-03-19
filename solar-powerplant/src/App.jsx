import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Login from './pages/auth/Login';
import Home from './pages/Home';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import Demo3DModel from './pages/Demo3DModel';
import SuperAdmin from './pages/SuperAdmin ';
import Admin from './pages/admin';
import Technician from './pages/Technician';
import SolarPlantMonitoring from './pages/plants/SolarPlantMonitoring';
import FullScreenLayout from './components/FullScreenLayout';
import DIY5VMonitoring from './pages/plants/DIY5VMonitoring';



function App() {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check if user is authenticated on app load
  useEffect(() => {
    // Simulate checking authentication status
    // In a real app, you might want to verify the token with the backend
    setTimeout(() => {
      setIsCheckingAuth(false);
    }, 500);
  }, []);

  // Layout component for pages with header and footer
  const Layout = ({ children }) => (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );

  // Show loading spinner while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Routes with Layout */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/about" element={<Layout><About /></Layout>} />
          <Route path="/demo-3d-model" element={<Layout><Demo3DModel /></Layout>} />
          
          {/* Login Route - Redirect to dashboard if already authenticated */}
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <Layout><Login /></Layout>
            } 
          />
          
          {/* Protected Routes with Layout */}
          <Route 
            path="/dashboard" 
            element={
              isAuthenticated ? (
                <Layout>
                  <Dashboard />
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
              <Route 
            path="/plants/:plantId/monitoring" 
            element={
           
                <FullScreenLayout>
                  <SolarPlantMonitoring />
                </FullScreenLayout>
              
            } 
          />
               <Route 
            path="/plants/:plantId/diy5v-monitoring" 
            element={
              
                <FullScreenLayout>
                  <DIY5VMonitoring />
                </FullScreenLayout>
              
            } 
          />
          {/* Role-based Routes */}
      <Route 
  path="/super-admin" 
  element={
    isAuthenticated && user?.role === 'super_admin' ? (
      <Layout>
        <SuperAdmin />
      </Layout>
    ) : (
      <Navigate to="/dashboard" />
    )
  } 
/>

          <Route 
            path="/admin" 
            element={
              isAuthenticated ? (
                <Layout>
                  <Admin/>
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            } 
          />

          <Route 
            path="/technician" 
            element={
              isAuthenticated ? (
                <Layout>
                 <Technician/>
                </Layout>
              ) : (
                <Navigate to="/login" />
              )
            } 
          />

          {/* Default redirect - based on authentication status */}
          <Route 
            path="*" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/" />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;