import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { FiServer, FiShield, FiActivity, FiSettings, FiLogOut, FiGlobe } from 'react-icons/fi';

interface Server {
  id: string;
  name: string;
  country: string;
  city: string;
  flag: string;
  latency: number;
  load: number;
  health: 'online' | 'degraded' | 'offline';
}

const servers: Server[] = [
  { id: 'jhb-01', name: 'Johannesburg', country: 'South Africa', city: 'Johannesburg', flag: 'ZA', latency: 15, load: 25, health: 'online' },
  { id: 'nyc-01', name: 'New York', country: 'United States', city: 'New York', flag: 'US', latency: 180, load: 45, health: 'online' },
  { id: 'lon-01', name: 'London', country: 'United Kingdom', city: 'London', flag: 'GB', latency: 120, load: 35, health: 'online' },
  { id: 'sgp-01', name: 'Singapore', country: 'Singapore', city: 'Singapore', flag: 'SG', latency: 200, load: 55, health: 'online' },
  { id: 'fra-01', name: 'Frankfurt', country: 'Germany', city: 'Frankfurt', flag: 'DE', latency: 130, load: 30, health: 'online' },
];

const Dashboard = () => {
  const { user, logout } = useAuthStore();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionTime, setConnectionTime] = useState(0);
  const [currentServer, setCurrentServer] = useState<Server | null>(null);
  const [usage, setUsage] = useState({ used: 1.2, limit: 2048 }); // MB
  const [killSwitch, setKillSwitch] = useState(true);
  const [autoConnect, setAutoConnect] = useState(false);
  const [serverList, setServerList] = useState(servers);

  // Connection timer
  useEffect(() => {
    let interval: number;
    if (isConnected) {
      interval = setInterval(() => {
        setConnectionTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  // Simulate usage tracking
  useEffect(() => {
    let interval: number;
    if (isConnected) {
      interval = setInterval(() => {
        setUsage(prev => ({
          used: Math.min(prev.used + 0.05, prev.limit)
        }));
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  // Simulate server health updates
  useEffect(() => {
    const interval = setInterval(() => {
      setServerList(prev => prev.map(server => ({
        ...server,
        load: Math.min(Math.max(server.load + (Math.random() - 0.5) * 10, 0), 100),
        latency: Math.max(server.latency + (Math.random() - 0.5) * 5, 1)
      })));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatBytes = (mb: number) => {
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(2)} GB`;
  };

  const toggleConnection = async () => {
    if (isConnected) {
      // Disconnect
      setIsConnected(false);
      setConnectionTime(0);
      setCurrentServer(null);
    } else {
      // Connect to first available server
      const server = serverList.find(s => s.health === 'online' && s.load < 80);
      if (server) {
        setIsConnected(true);
        setCurrentServer(server);
      }
    }
  };

  const healthColor = (health: string) => {
    switch (health) {
      case 'online': return 'text-green-400';
      case 'degraded': return 'text-yellow-400';
      case 'offline': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const healthBg = (health: string) => {
    switch (health) {
      case 'online': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-dark-card border-r border-dark-border hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-cyan-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2.25c5.385 0 9.75 4.365 9.75 9.75s-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12 6.615 2.25 12 2.25z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 7v5m0 0l-3-3m3 3l3-3" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">RWAXVPN</h1>
              <p className="text-xs text-dark-text">Professional VPN</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 bg-primary-500/10 text-primary-500 rounded-lg">
            <FiServer className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/servers" className="flex items-center gap-3 px-4 py-3 text-dark-text hover:text-white hover:bg-dark-border/50 rounded-lg transition-colors">
            <FiGlobe className="w-5 h-5" />
            <span>Servers</span>
          </Link>
          <Link to="/settings" className="flex items-center gap-3 px-4 py-3 text-dark-text hover:text-white hover:bg-dark-border/50 rounded-lg transition-colors">
            <FiSettings className="w-5 h-5" />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-dark-border">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-cyan-600 rounded-full flex items-center justify-center">
              <span className="font-bold text-white">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user?.username}</p>
              <p className="text-xs text-dark-text truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors mt-2"
          >
            <FiLogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="md:ml-64 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white">Dashboard</h2>
            <p className="text-dark-text">Welcome back, {user?.username}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-dark-card px-4 py-2 rounded-lg border border-dark-border">
              <span className="text-sm text-dark-text">Data Usage:</span>
              <span className="ml-2 font-semibold text-white">{formatBytes(usage.used)} / {formatBytes(usage.limit)}</span>
            </div>
          </div>
        </div>

        {/* Connection Card */}
        <div className="bg-dark-card rounded-2xl p-8 shadow-xl mb-8">
          <div className="text-center">
            <div className="inline-block relative mb-6">
              <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-colors duration-500 ${
                isConnected ? 'bg-green-500/20' : 'bg-dark-border'
              }`}>
                <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-colors duration-500 ${
                  isConnected ? 'bg-green-500' : 'bg-gradient-to-br from-primary-500 to-cyan-600'
                }`}>
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isConnected ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2.25c5.385 0 9.75 4.365 9.75 9.75s-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12 6.615 2.25 12 2.25z" />
                    )}
                  </svg>
                </div>
              </div>
              {isConnected && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-400 rounded-full flex items-center justify-center animate-pulse">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              )}
            </div>

            <h3 className="text-2xl font-bold text-white mb-2">
              {isConnected ? 'Connected' : 'Disconnected'}
            </h3>
            <p className="text-dark-text mb-6">
              {isConnected ? `Connected to ${currentServer?.name} (${currentServer?.country})` : 'Select a server to connect'}
            </p>

            <div className="text-4xl font-mono font-bold text-white mb-8">
              {isConnected ? formatTime(connectionTime) : '--:--:--'}
            </div>

            <button
              onClick={toggleConnection}
              className={`w-full max-w-xs py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
                isConnected
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-gradient-to-r from-primary-500 to-cyan-600 hover:from-primary-600 hover:to-cyan-700 text-white'
              }`}
            >
              {isConnected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        </div>

        {/* Server Selection */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Available Servers</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {serverList.map((server) => (
              <div
                key={server.id}
                className={`bg-dark-card rounded-xl p-4 border transition-colors ${
                  currentServer?.id === server.id
                    ? 'border-primary-500'
                    : 'border-dark-border hover:border-primary-500/50'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                      <span className="font-bold text-white">{server.flag}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">{server.name}</h4>
                      <p className="text-sm text-dark-text">{server.city}, {server.country}</p>
                    </div>
                  </div>
                  <span className={`text-sm font-medium ${healthColor(server.health)}`}>
                    {server.health}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-dark-text">Latency</span>
                    <span className="font-mono text-white">{server.latency.toFixed(0)} ms</span>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-dark-text">Load</span>
                      <span className="text-dark-text">{server.load.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          server.load > 80 ? 'bg-red-500' : server.load > 50 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${server.load}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {currentServer?.id !== server.id && (
                  <button
                    onClick={() => {
                      // In real app, this would connect to selected server
                      setCurrentServer(server);
                      setIsConnected(true);
                    }}
                    className="w-full mt-4 py-2 bg-dark-border hover:bg-dark-border/70 text-white rounded-lg transition-colors text-sm"
                  >
                    Connect
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-semibold text-white">Kill Switch</h4>
                <p className="text-sm text-dark-text">Block internet if VPN drops</p>
              </div>
              <button
                onClick={() => setKillSwitch(!killSwitch)}
                className={`w-12 h-6 rounded-full transition-colors relative ${
                  killSwitch ? 'bg-green-500' : 'bg-dark-border'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                    killSwitch ? 'left-7' : 'left-1'
                  }`}
                ></div>
              </button>
            </div>
            <div className="text-sm text-dark-text">
              {killSwitch ? 'Enabled - Your internet is protected' : 'Disabled - Internet may leak'}
            </div>
          </div>

          <div className="bg-dark-card rounded-xl p-6 border border-dark-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="font-semibold text-white">Auto Connect</h4>
                <p className="text-sm text-dark-text">Connect on system startup</p>
              </div>
              <button
                onClick={() => setAutoConnect(!autoConnect)}
                className={`w-12 h-6 rounded-full transition-colors relative ${
                  autoConnect ? 'bg-green-500' : 'bg-dark-border'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                    autoConnect ? 'left-7' : 'left-1'
                  }`}
                ></div>
              </button>
            </div>
            <div className="text-sm text-dark-text">
              {autoConnect ? 'Enabled - Will connect on startup' : 'Disabled - Manual connection required'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
