import React from 'react';
import { Link } from 'react-router-dom';

const Demo3DModel = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">3D Plant Model Demo</h1>
          <p className="mt-2 text-gray-600">
            Interactive 3D visualization of solar power plants
          </p>
        </div>

        {/* Demo Content */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Placeholder for 3D Model */}
          <div className="bg-gray-800 h-96 flex items-center justify-center">
            <div className="text-center text-white">
              <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">3D Model Viewer</h3>
              <p className="text-gray-300 mb-4">
                This area will display the interactive 3D model of the solar plant
              </p>
              <div className="space-y-2 text-sm text-gray-400">
                <p>• Rotate: Click and drag</p>
                <p>• Zoom: Mouse wheel</p>
                <p>• Pan: Right-click and drag</p>
              </div>
            </div>
          </div>

          {/* Model Controls */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-wrap gap-4 justify-center">
              <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                Reset View
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
                Day Mode
              </button>
              <button className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                Night Mode
              </button>
              <button className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
                Show Components
              </button>
            </div>
          </div>

          {/* Plant Information */}
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Plant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Technical Specifications</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Total Capacity: 5 MW</li>
                  <li>• Number of Panels: 12,500</li>
                  <li>• Inverters: 25 units</li>
                  <li>• Installation Date: January 2023</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Performance Data</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Current Output: 3.8 MW</li>
                  <li>• Efficiency: 94.2%</li>
                  <li>• Today's Generation: 28,500 kWh</li>
                  <li>• Uptime: 99.7%</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Demo3DModel;