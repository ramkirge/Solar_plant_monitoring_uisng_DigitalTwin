// SolarPlantMonitoring.jsx
import React, { useState, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';

// Enhanced Mock Data with Panel-wise Information
const mockData = {
  plantInfo: {
    name: "Techno India NJR Institute of Technology",
    capacity: "50KWp",
    location: "Udaipur, Rajasthan",
    totalPanels: 170,
    inverters: 2,
    dailyProduction: "180-220 kWh",
    totalProduction: "45,000 kWh",
    efficiency: "85%"
  },
  arrays: [
    {
      id: 1,
      name: "SPV Array 1",
      panels: 85,
      strings: 5,
      panelsPerString: 17,
      voltage: 612,
      current: 8.48,
      status: "Operational",
      temperature: 42,
      dailyYield: 90,
      panelsData: Array.from({ length: 85 }, (_, i) => ({
        id: `A1-P${i + 1}`,
        string: Math.floor(i / 17) + 1,
        position: i + 1,
        voltage: 35.8 + Math.random() * 0.4,
        current: 8.45 + Math.random() * 0.1,
        power: 300 + Math.random() * 10,
        temperature: 40 + Math.random() * 8,
        efficiency: 18.5 + Math.random() * 1.5,
        status: Math.random() > 0.95 ? "Fault" : "Normal",
        irradiance: 800 + Math.random() * 200
      }))
    },
    {
      id: 2,
      name: "SPV Array 2",
      panels: 85,
      strings: 5,
      panelsPerString: 17,
      voltage: 610,
      current: 8.45,
      status: "Operational",
      temperature: 41,
      dailyYield: 88,
      panelsData: Array.from({ length: 85 }, (_, i) => ({
        id: `A2-P${i + 1}`,
        string: Math.floor(i / 17) + 1,
        position: i + 1,
        voltage: 35.7 + Math.random() * 0.4,
        current: 8.43 + Math.random() * 0.1,
        power: 298 + Math.random() * 12,
        temperature: 39 + Math.random() * 9,
        efficiency: 18.3 + Math.random() * 1.7,
        status: Math.random() > 0.97 ? "Fault" : "Normal",
        irradiance: 780 + Math.random() * 220
      }))
    }
  ],
  inverters: [
    {
      id: 1,
      name: "INVT BG25KTR-1",
      capacity: "25 KW",
      inputVoltage: 612,
      outputVoltage: 400,
      frequency: 50,
      efficiency: "97.5%",
      status: "Online",
      temperature: 35,
      dailyOutput: 115,
      dcPower: 24500,
      acPower: 23900
    },
    {
      id: 2,
      name: "INVT BG25KTR-2",
      capacity: "25 KW",
      inputVoltage: 610,
      outputVoltage: 400,
      frequency: 50,
      efficiency: "97.2%",
      status: "Online",
      temperature: 36,
      dailyOutput: 112,
      dcPower: 24200,
      acPower: 23500
    }
  ],
  grid: {
    netExport: 25,
    gridVoltage: 415,
    gridFrequency: 49.8,
    powerQuality: "Excellent",
    totalExport: 1250,
    totalImport: 450
  }
};

// Solar Panel Component with Individual Data
const SolarPanel = ({ position, rotation, onClick, panelData, isFaulty }) => {
  const meshRef = useRef();
  
  const handleClick = (e) => {
    e.stopPropagation();
    onClick(panelData);
  };

  return (
    <group position={position} rotation={rotation}>
      <mesh ref={meshRef} onClick={handleClick}>
        <boxGeometry args={[1.6, 0.04, 1]} />
        <meshStandardMaterial color={isFaulty ? "#e74c3c" : "#2c3e50"} />
      </mesh>
      {/* Panel frame */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[1.7, 0.02, 1.1]} />
        <meshStandardMaterial color={isFaulty ? "#c0392b" : "#34495e"} />
      </mesh>
      {/* Blue cells */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[1.5, 0.01, 0.9]} />
        <meshStandardMaterial color={isFaulty ? "#f39c12" : "#3498db"} />
      </mesh>
    </group>
  );
};

// Solar Array Component
const SolarArray = ({ position, arrayData, onPanelClick }) => {
  const panels = [];
  const rows = 5;
  const cols = 17;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const panelIndex = row * cols + col;
      const panelData = arrayData.panelsData[panelIndex];
      const isFaulty = panelData.status === "Fault";
      
      panels.push(
        <SolarPanel
          key={`${row}-${col}`}
          position={[
            position[0] + col * 1.8,
            position[1],
            position[2] + row * 1.2
          ]}
          rotation={[0, 0, 0]}
          panelData={panelData}
          isFaulty={isFaulty}
          onClick={onPanelClick}
        />
      );
    }
  }
  
  return (
    <group>
      {panels}
      {/* Array base */}
      <mesh position={[position[0] + 14, position[1] - 0.5, position[2] + 2]}>
        <boxGeometry args={[35, 0.1, 8]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
    </group>
  );
};

// Inverter Component
const Inverter = ({ position, onClick, data }) => {
  return (
    <group position={position} onClick={() => onClick(data)}>
      <mesh>
        <boxGeometry args={[2, 1.5, 1]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
      <Text
        position={[0, 1.2, 0.6]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        INVERTER
      </Text>
      <Text
        position={[0, 0.8, 0.6]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {data.name.split('-')[1]}
      </Text>
    </group>
  );
};

// Main Solar Plant Component
const SolarPlant = ({ onComponentClick, onPanelClick }) => {
  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#27ae60" />
      </mesh>
      
      {/* Building structure */}
      <mesh position={[0, 0, -15]}>
        <boxGeometry args={[20, 8, 10]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      
      {/* Solar Array 1 */}
      <SolarArray
        position={[-20, 0, 10]}
        arrayData={mockData.arrays[0]}
        onPanelClick={onPanelClick}
      />
      
      {/* Solar Array 2 */}
      <SolarArray
        position={[15, 0, 10]}
        arrayData={mockData.arrays[1]}
        onPanelClick={onPanelClick}
      />
      
      {/* Inverter 1 */}
      <Inverter
        position={[-5, 0, -5]}
        data={mockData.inverters[0]}
        onClick={onComponentClick}
      />
      
      {/* Inverter 2 */}
      <Inverter
        position={[5, 0, -5]}
        data={mockData.inverters[1]}
        onClick={onComponentClick}
      />
      
      {/* Grid Connection Point */}
      <mesh position={[0, 0, -10]} onClick={() => onComponentClick(mockData.grid)}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial color="#f39c12" />
        <Text
          position={[0, 1.5, 0]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          GRID
        </Text>
      </mesh>
    </group>
  );
};

// Data Card Component - Right corner version
const DataCard = ({ data, onClose, type }) => {
  if (!data) return null;

  const renderPanelData = () => (
    <div className="bg-white rounded-lg shadow-2xl p-4 w-80 border border-gray-200">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-gray-800">Panel Details</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100"
        >
          ×
        </button>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
          <span className="text-sm font-semibold text-gray-600">Panel ID:</span>
          <span className="text-sm font-bold text-blue-600">{data.id}</span>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-blue-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Voltage</span>
            <span className="text-sm font-bold text-blue-700">{data.voltage.toFixed(1)}V</span>
          </div>
          
          <div className="bg-green-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Current</span>
            <span className="text-sm font-bold text-green-700">{data.current.toFixed(2)}A</span>
          </div>
          
          <div className="bg-purple-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Power</span>
            <span className="text-sm font-bold text-purple-700">{data.power.toFixed(0)}W</span>
          </div>
          
          <div className="bg-orange-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Temperature</span>
            <span className="text-sm font-bold text-orange-700">{data.temperature.toFixed(1)}°C</span>
          </div>
          
          <div className="bg-teal-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Efficiency</span>
            <span className="text-sm font-bold text-teal-700">{data.efficiency.toFixed(1)}%</span>
          </div>
          
          <div className="bg-yellow-50 p-2 rounded">
            <span className="text-xs font-semibold text-gray-600 block">Irradiance</span>
            <span className="text-sm font-bold text-yellow-700">{data.irradiance.toFixed(0)}W/m²</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center pt-3 border-t border-gray-200 text-xs">
          <div>
            <span className="font-semibold text-gray-600">String:</span>
            <span className="ml-1 font-bold text-gray-800">{data.string}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Position:</span>
            <span className="ml-1 font-bold text-gray-800">{data.position}</span>
          </div>
          <div className={`px-2 py-1 rounded-full font-bold ${
            data.status === "Normal" 
              ? "bg-green-100 text-green-800" 
              : "bg-red-100 text-red-800"
          }`}>
            {data.status}
          </div>
        </div>
      </div>
    </div>
  );

  const renderInverterData = () => (
    <div className="bg-white rounded-lg shadow-2xl p-4 w-80 border border-gray-200">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-gray-800">{data.name}</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100"
        >
          ×
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-blue-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Capacity</span>
          <span className="text-sm font-bold text-blue-700">{data.capacity}</span>
        </div>
        
        <div className="bg-green-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Efficiency</span>
          <span className="text-sm font-bold text-green-700">{data.efficiency}</span>
        </div>
        
        <div className="bg-purple-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Input Voltage</span>
          <span className="text-sm font-bold text-purple-700">{data.inputVoltage}V</span>
        </div>
        
        <div className="bg-orange-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Output Voltage</span>
          <span className="text-sm font-bold text-orange-700">{data.outputVoltage}V</span>
        </div>
        
        <div className="bg-teal-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Temperature</span>
          <span className="text-sm font-bold text-teal-700">{data.temperature}°C</span>
        </div>
        
        <div className="bg-yellow-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Daily Output</span>
          <span className="text-sm font-bold text-yellow-700">{data.dailyOutput}kWh</span>
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200 text-xs">
        <div>
          <span className="font-semibold text-gray-600">DC Power:</span>
          <span className="ml-1 font-bold text-gray-800">{(data.dcPower / 1000).toFixed(1)}kW</span>
        </div>
        <div>
          <span className="font-semibold text-gray-600">AC Power:</span>
          <span className="ml-1 font-bold text-gray-800">{(data.acPower / 1000).toFixed(1)}kW</span>
        </div>
        <div className={`px-2 py-1 rounded-full font-bold ${
          data.status === "Online" 
            ? "bg-green-100 text-green-800" 
            : "bg-red-100 text-red-800"
        }`}>
          {data.status}
        </div>
      </div>
    </div>
  );

  const renderGridData = () => (
    <div className="bg-white rounded-lg shadow-2xl p-4 w-80 border border-gray-200">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold text-gray-800">Grid Connection</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-gray-100"
        >
          ×
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-blue-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Net Export</span>
          <span className="text-sm font-bold text-blue-700">{data.netExport} kW</span>
        </div>
        
        <div className="bg-green-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Grid Voltage</span>
          <span className="text-sm font-bold text-green-700">{data.gridVoltage}V</span>
        </div>
        
        <div className="bg-purple-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Frequency</span>
          <span className="text-sm font-bold text-purple-700">{data.gridFrequency}Hz</span>
        </div>
        
        <div className="bg-orange-50 p-2 rounded">
          <span className="text-xs font-semibold text-gray-600 block">Power Quality</span>
          <span className="text-sm font-bold text-orange-700">{data.powerQuality}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-200 text-xs">
        <div className="text-center">
          <span className="font-semibold text-gray-600 block">Total Export</span>
          <span className="text-sm font-bold text-green-600">{data.totalExport} kWh</span>
        </div>
        <div className="text-center">
          <span className="font-semibold text-gray-600 block">Total Import</span>
          <span className="text-sm font-bold text-red-600">{data.totalImport} kWh</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="absolute top-4 right-4 z-50">
      {type === 'panel' && renderPanelData()}
      {type === 'inverter' && renderInverterData()}
      {type === 'grid' && renderGridData()}
    </div>
  );
};

// Main Component - Full screen without internal header
const SolarPlantMonitoring = () => {
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [componentType, setComponentType] = useState(null);

  const handleComponentClick = (componentData, type) => {
    setSelectedComponent(componentData);
    setComponentType(type);
  };

  const handlePanelClick = (panelData) => {
    setSelectedComponent(panelData);
    setComponentType('panel');
  };

  const handleCloseCard = () => {
    setSelectedComponent(null);
    setComponentType(null);
  };

  return (
    <div className="w-full h-full relative bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Back to Dashboard Button */}
        <button
          onClick={() => window.history.back()}
          className="absolute top-4 left-4 z-50 px-4 py-2 
                    bg-black/60 hover:bg-black/80 
                    text-white rounded-lg border border-white/20
                    backdrop-blur-md transition"
        >
          ← Back to Dashboard
        </button>

      {/* 3D Canvas - Full screen */}
      <Canvas 
        camera={{ position: [0, 15, 30], fov: 50 }}
        style={{ height: '100vh', width: '100vw' }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <SolarPlant 
          onComponentClick={(data) => handleComponentClick(data, data.name?.includes('INVT') ? 'inverter' : 'grid')}
          onPanelClick={handlePanelClick}
        />
        <OrbitControls />
      </Canvas>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded-lg text-sm backdrop-blur-sm border border-white/20">
        <div className="font-semibold mb-1">Click on components to view details:</div>
        <div>• Solar Panels - Individual panel parameters</div>
        <div>• Inverters - Conversion efficiency & status</div>
        <div>• Grid - Export/Import data</div>
      </div>

      {/* Data Card - Now properly positioned in top-right corner */}
      {selectedComponent && (
        <DataCard 
          data={selectedComponent} 
          onClose={handleCloseCard}
          type={componentType}
        />
      )}
    </div>
  );
};

export default SolarPlantMonitoring;