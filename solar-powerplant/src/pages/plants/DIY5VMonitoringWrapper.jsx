import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import DIY5VMonitoring from './DIY5VMonitoring';

const DIY5VMonitoringWrapper = () => {
  const { plantId } = useParams();
  const { plants } = useSelector(state => state.plants);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if the plant exists and is DIY5V
    const plant = plants?.find(p => p._id === plantId);
    if (plant && plant.code === 'DIY5V') {
      setIsAuthorized(true);
    } else {
      setIsAuthorized(false);
    }
    setLoading(false);
  }, [plantId, plants]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
          <p className="mt-4">Loading DIY5V Monitoring...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white bg-gray-900 p-8 rounded-lg border border-gray-700">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="mb-4">DIY5V Monitoring is only available for DIY5V plants.</p>
          <button 
            onClick={() => window.history.back()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return <DIY5VMonitoring />;
};

export default DIY5VMonitoringWrapper;