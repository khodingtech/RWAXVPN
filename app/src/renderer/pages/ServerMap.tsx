import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useAuthStore } from '../store/authStore';
import { FiGlobe } from 'react-icons/fi';
import 'leaflet/dist/leaflet.css';

interface Server {
  id: string;
  name: string;
  country: string;
  city: string;
  flag: string;
  latitude: number;
  longitude: number;
  load: number;
  health: 'online' | 'degraded' | 'offline';
}

const servers: Server[] = [
  { id: 'jhb-01', name: 'Johannesburg', country: 'South Africa', city: 'Johannesburg', flag: 'ZA', latitude: -26.2041, longitude: 28.0473, load: 25, health: 'online' },
  { id: 'nyc-01', name: 'New York', country: 'United States', city: 'New York', flag: 'US', latitude: 40.7128, longitude: -74.0060, load: 45, health: 'online' },
  { id: 'lon-01', name: 'London', country: 'United Kingdom', city: 'London', flag: 'GB', latitude: 51.5074, longitude: -0.1278, load: 35, health: 'online' },
  { id: 'sgp-01', name: 'Singapore', country: 'Singapore', city: 'Singapore', flag: 'SG', latitude: 1.3521, longitude: 103.8198, load: 55, health: 'online' },
  { id: 'fra-01', name: 'Frankfurt', country: 'Germany', city: 'Frankfurt', flag: 'DE', latitude: 50.1109, longitude: 8.6821, load: 30, health: 'online' },
];

const ServerMap = () => {
  const { isConnected, currentServer } = useAuthStore();

  const healthColor = (health: string) => {
    switch (health) {
      case 'online': return 'text-green-400';
      case 'degraded': return 'text-yellow-400';
      case 'offline': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white">Server Selection</h2>
            <p className="text-dark-text">Choose your VPN server location</p>
          </div>
          <div className="flex items-center gap-2">
            <FiGlobe className="w-6 h-6 text-primary-500" />
            <span className="text-dark-text">{servers.length} servers worldwide</span>
          </div>
        </div>

        {/* Map Container */}
        <div className="bg-dark-card rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="h-[600px] relative">
            <MapContainer
              center={[20, 0]}
              zoom={2}
              zoomControl={false}
              attributionControl={false}
              dragging={true}
              touchZoom={true}
              scrollWheelZoom={true}
              doubleClickZoom={true}
              boxZoom={true}
              keyboard={true}
              zoomAnimation={true}
              animate={true}
              preferCanvas={false}
              worldCopyJump={true}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              
              {servers.map((server) => (
                <Marker
                  key={server.id}
                  position={[server.latitude, server.longitude]}
                >
                  <Popup>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <span className="text-2xl">{server.flag}</span>
                        <h4 className="font-bold text-gray-900">{server.name}</h4>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{server.city}, {server.country}</p>
                      <div className="flex justify-between items-center bg-gray-100 p-2 rounded">
                        <span className="text-sm text-gray-700">Load:</span>
                        <div className="w-24 bg-gray-300 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              server.load > 80 ? 'bg-red-500' : server.load > 50 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${server.load}%` }}
                          ></div>
                        </div>
                      </div>
                      <span className={`text-xs mt-2 block ${healthColor(server.health)}`}>
                        Status: {server.health}
                      </span>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Server List */}
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Quick Access</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {servers.map((server) => (
              <div
                key={server.id}
                className={`bg-dark-card rounded-xl p-4 border transition-colors ${
                  currentServer?.id === server.id
                    ? 'border-primary-500'
                    : 'border-dark-border hover:border-primary-500/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-2xl">
                      {server.flag}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white text-lg">{server.name}</h4>
                      <p className="text-sm text-dark-text">{server.city}, {server.country}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${healthColor(server.health)}`}>
                    {server.health}
                  </span>
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dark-text">Latency</span>
                    <span className="font-mono text-white">{(Math.random() * 100 + 50).toFixed(0)} ms</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-dark-text">Load</span>
                    <span className="text-white">{server.load.toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerMap;
