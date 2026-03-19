import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { 
  createPlantStart,
  createPlantSuccess,
  createPlantFailure,
  updatePlantStart,
  updatePlantSuccess,
  updatePlantFailure,
  deletePlantStart,
  deletePlantSuccess,
  deletePlantFailure
} from '../store/slices/plantSlice';
import { plantService } from '../services/plantService';

const PlantManagement = ({ plants, loading, userRole, canEdit = true }) => {
  const dispatch = useDispatch();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    location: {
      address: '',
      city: '',
      state: '',
      country: '',
      coordinates: {
        latitude: '',
        longitude: ''
      }
    },
    specifications: {
      capacity: '',
      technology: 'monocrystalline',
      panel_count: '',
      inverter_count: '',
      installation_date: '',
      efficiency: ''
    },
    financial: {
      total_investment: '',
      maintenance_budget: '',
      tariff_rate: ''
    },
    operational: {
      status: 'operational'
    }
  });

  const handleCreatePlant = async (e) => {
    e.preventDefault();
    try {
      dispatch(createPlantStart());
      const response = await plantService.createPlant(formData);
      dispatch(createPlantSuccess(response));
      setShowCreateModal(false);
      setFormData({
        name: '',
        code: '',
        description: '',
        location: { address: '', city: '', state: '', country: '', coordinates: { latitude: '', longitude: '' }},
        specifications: { capacity: '', technology: 'monocrystalline', panel_count: '', inverter_count: '', installation_date: '', efficiency: '' },
        financial: { total_investment: '', maintenance_budget: '', tariff_rate: '' },
        operational: { status: 'operational' }
      });
    } catch (error) {
      dispatch(createPlantFailure(error.message));
    }
  };

  const handleUpdatePlant = async (e) => {
    e.preventDefault();
    try {
      dispatch(updatePlantStart());
      const response = await plantService.updatePlant(selectedPlant._id, formData);
      dispatch(updatePlantSuccess(response));
      setShowEditModal(false);
      setSelectedPlant(null);
    } catch (error) {
      dispatch(updatePlantFailure(error.message));
    }
  };

  const handleDeletePlant = async (plantId) => {
    if (window.confirm('Are you sure you want to delete this plant?')) {
      try {
        dispatch(deletePlantStart());
        await plantService.deletePlant(plantId);
        dispatch(deletePlantSuccess(plantId));
      } catch (error) {
        dispatch(deletePlantFailure(error.message));
      }
    }
  };

  const openEditModal = (plant) => {
    setSelectedPlant(plant);
    setFormData({
      name: plant.name,
      code: plant.code,
      description: plant.description || '',
      location: plant.location || { address: '', city: '', state: '', country: '', coordinates: { latitude: '', longitude: '' }},
      specifications: plant.specifications || { capacity: '', technology: 'monocrystalline', panel_count: '', inverter_count: '', installation_date: '', efficiency: '' },
      financial: plant.financial || { total_investment: '', maintenance_budget: '', tariff_rate: '' },
      operational: plant.operational || { status: 'operational' }
    });
    setShowEditModal(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'offline': return 'bg-red-100 text-red-800';
      case 'construction': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Plant Management</h2>
          {canEdit && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              + Add Plant
            </button>
          )}
        </div>
      </div>

      {/* Plants Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Plant
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Location
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              {canEdit && (
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {plants?.map((plant) => (
              <tr key={plant._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-medium">
                        {plant.name?.charAt(0) || 'P'}
                      </span>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{plant.name}</div>
                      <div className="text-sm text-gray-500">{plant.code}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{plant.specifications?.capacity} kW</div>
                  <div className="text-sm text-gray-500">{plant.specifications?.technology}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{plant.location?.city}</div>
                  <div className="text-sm text-gray-500">{plant.location?.state}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(plant.operational?.status)}`}>
                    {plant.operational?.status || 'Unknown'}
                  </span>
                </td>
                {canEdit && (
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => openEditModal(plant)}
                      className="text-indigo-600 hover:text-indigo-900 mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePlant(plant._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Plant Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Plant</h3>
              <form onSubmit={handleCreatePlant}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Plant Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Plant Code</label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({...formData, code: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Capacity (kW)</label>
                    <input
                      type="number"
                      required
                      value={formData.specifications.capacity}
                      onChange={(e) => setFormData({
                        ...formData, 
                        specifications: {...formData.specifications, capacity: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">City</label>
                    <input
                      type="text"
                      required
                      value={formData.location.city}
                      onChange={(e) => setFormData({
                        ...formData, 
                        location: {...formData.location, city: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Create Plant
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Plant Modal */}
      {showEditModal && selectedPlant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Plant</h3>
              <form onSubmit={handleUpdatePlant}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Plant Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      value={formData.operational.status}
                      onChange={(e) => setFormData({
                        ...formData, 
                        operational: {...formData.operational, status: e.target.value}
                      })}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-green-500 focus:border-green-500"
                    >
                      <option value="operational">Operational</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="offline">Offline</option>
                      <option value="construction">Construction</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                  >
                    Update Plant
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlantManagement;