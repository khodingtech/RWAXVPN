import React, { useState } from 'react';
import { FiSettings, FiShield, FiLock, FiGlobe, FiBell, FiUser, FiLogOut } from 'react-icons/fi';

const Settings = () => {
  const [settings, setSettings] = useState({
    killSwitch: true,
    autoConnect: false,
    dnsLeakProtection: true,
    ipv6LeakProtection: true,
    webRTCProtection: true,
    notifications: true,
    startup: false,
    language: 'en',
    theme: 'dark'
  });

  const handleChange = (setting: keyof typeof settings, value: any) => {
    setSettings(prev => ({ ...prev, [setting]: value }));
  };

  return (
    <div className="min-h-screen bg-dark-bg p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white">Settings</h2>
            <p className="text-dark-text">Configure your VPN preferences</p>
          </div>
        </div>

        {/* Settings Categories */}
        <div className="space-y-8">
          {/* Connection Settings */}
          <div className="bg-dark-card rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiLock className="w-6 h-6 text-primary-500" />
                Connection Settings
              </h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiShield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Kill Switch</h4>
                    <p className="text-sm text-dark-text">Block internet when VPN drops</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('killSwitch', !settings.killSwitch)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.killSwitch ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.killSwitch ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiGlobe className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Auto Connect</h4>
                    <p className="text-sm text-dark-text">Connect on system startup</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('autoConnect', !settings.autoConnect)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.autoConnect ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.autoConnect ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiLock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">DNS Leak Protection</h4>
                    <p className="text-sm text-dark-text">Route all DNS through VPN</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('dnsLeakProtection', !settings.dnsLeakProtection)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.dnsLeakProtection ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.dnsLeakProtection ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiShield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">IPv6 Protection</h4>
                    <p className="text-sm text-dark-text">Block IPv6 traffic</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('ipv6LeakProtection', !settings.ipv6LeakProtection)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.ipv6LeakProtection ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.ipv6LeakProtection ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiShield className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">WebRTC Protection</h4>
                    <p className="text-sm text-dark-text">Prevent WebRTC leaks</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('webRTCProtection', !settings.webRTCProtection)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.webRTCProtection ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.webRTCProtection ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>
            </div>
          </div>

          {/* Application Settings */}
          <div className="bg-dark-card rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiSettings className="w-6 h-6 text-primary-500" />
                Application Settings
              </h3>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiBell className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Notifications</h4>
                    <p className="text-sm text-dark-text">Show connection status alerts</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('notifications', !settings.notifications)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.notifications ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.notifications ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-lg flex items-center justify-center text-primary-500">
                    <FiUser className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-white">Run at Startup</h4>
                    <p className="text-sm text-dark-text">Launch on Windows startup</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChange('startup', !settings.startup)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    settings.startup ? 'bg-green-500' : 'bg-dark-border'
                  }`}
                >
                  <div
                    className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                      settings.startup ? 'left-7' : 'left-1'
                    }`}
                  ></div>
                </button>
              </div>

              <div>
                <h4 className="font-semibold text-white mb-3">Language</h4>
                <select
                  value={settings.language}
                  onChange={(e) => handleChange('language', e.target.value)}
                  className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="zh">Chinese</option>
                  <option value="ja">Japanese</option>
                </select>
              </div>
            </div>
          </div>

          {/* Account Info */}
          <div className="bg-dark-card rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-dark-border">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiUser className="w-6 h-6 text-primary-500" />
                Account Information
              </h3>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-dark-text mb-2">Username</label>
                  <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white">
                    testuser
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-dark-text mb-2">Email</label>
                  <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white">
                    test@example.com
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-dark-text mb-2">Plan</label>
                  <div className="flex items-center gap-2">
                    <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white">
                      Free Tier
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-dark-text mb-2">Data Limit</label>
                  <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white">
                      2 GB / month
                  </div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-primary-500/10 rounded-lg border border-primary-500/20">
                <h4 className="font-semibold text-primary-500 mb-2">Data Usage</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-primary-500">1.2 GB</span>
                      <span className="text-dark-text">2 GB</span>
                    </div>
                    <div className="w-full bg-dark-border rounded-full h-3">
                      <div className="h-3 rounded-full bg-gradient-to-r from-primary-500 to-cyan-600" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-white">60%</span>
                  </div>
                </div>
              </div>

              <button className="mt-6 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors w-full md:w-auto">
                Sign Out
              </button>
            </div>
          </div>

          {/* About */}
          <div className="bg-dark-card rounded-2xl shadow-lg overflow-hidden">
            <div className="px-6 py-4">
              <h3 className="text-xl font-bold text-white">About</h3>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <h4 className="font-semibold text-white mb-2">Version</h4>
                <div className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white">
                  1.0.0
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-white mb-2">Website</h4>
                <a href="https://rwaxvpn.com" className="text-primary-500 hover:text-primary-400 transition-colors">
                  https://rwaxvpn.com
                </a>
              </div>

              <div className="pt-4 border-t border-dark-border">
                <p className="text-sm text-dark-text">
                  © 2024 RWAXVPN. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
