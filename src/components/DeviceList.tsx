import React from 'react';
import { NetworkDevice } from '../types/network';
import { Server, Router, Wifi, Shield, HardDrive, Activity } from 'lucide-react';

interface DeviceListProps {
  devices: NetworkDevice[];
  selectedDevice: NetworkDevice | null;
  onDeviceSelect: (device: NetworkDevice) => void;
}

const DeviceList: React.FC<DeviceListProps> = ({ devices, selectedDevice, onDeviceSelect }) => {
  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'router': return Router;
      case 'switch': return HardDrive;
      case 'server': return Server;
      case 'firewall': return Shield;
      case 'access-point': return Wifi;
      default: return Server;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-400 bg-green-400/20';
      case 'warning': return 'text-yellow-400 bg-yellow-400/20';
      case 'critical': return 'text-red-400 bg-red-400/20';
      case 'offline': return 'text-gray-400 bg-gray-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="rounded-xl p-6 shadow-xl bg-gradient-to-br from-gray-900/90 to-gray-800/80 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6 tracking-tight flex items-center gap-2">
        <Server className="w-6 h-6 text-blue-400" /> Network Devices
      </h3>
      <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
        {devices.map((device) => {
          const Icon = getDeviceIcon(device.type);
          const isSelected = selectedDevice?.id === device.id;
          return (
            <div
              key={device.id}
              onClick={() => onDeviceSelect(device)}
              className={`relative group cursor-pointer rounded-xl transition-all duration-300 shadow-lg border flex flex-col bg-gradient-to-br from-gray-800/80 to-gray-700/80 ${
                isSelected
                  ? 'border-blue-500 ring-2 ring-blue-400/40 scale-[1.03] shadow-blue-500/20'
                  : 'border-gray-700 hover:scale-[1.01] hover:shadow-xl hover:border-blue-400/40'
              }`}
              style={{ minHeight: 64 }}
            >
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className={`inline-block w-3 h-3 rounded-full mr-2 ${getStatusColor(device.status).split(' ')[0]}`}></span>
                  <Icon className="w-6 h-6 text-gray-300 drop-shadow" />
                  <div>
                    <h4 className="text-white font-semibold text-base leading-tight">{device.name}</h4>
                    <p className="text-gray-400 text-xs font-mono">{device.ip}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(device.status)}`}>{getStatusText(device.status)}</span>
              </div>
              {/* Animated expansion for details */}
              <div
                className={`overflow-hidden transition-all duration-300 ${isSelected ? 'max-h-64 opacity-100 py-3 px-4' : 'max-h-0 opacity-0 px-4 py-0'}`}
                style={{ background: isSelected ? 'rgba(30,41,59,0.7)' : 'transparent' }}
              >
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div title="CPU Usage">
                    <span className="text-gray-400">CPU Usage:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-gray-600 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            device.cpuUsage > 80 ? 'bg-red-500' :
                            device.cpuUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${device.cpuUsage}%` }}
                        />
                      </div>
                      <span className="text-white font-medium">{device.cpuUsage}%</span>
                    </div>
                  </div>
                  <div title="Memory Usage">
                    <span className="text-gray-400">Memory:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-gray-600 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            device.memoryUsage > 80 ? 'bg-red-500' :
                            device.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${device.memoryUsage}%` }}
                        />
                      </div>
                      <span className="text-white font-medium">{device.memoryUsage}%</span>
                    </div>
                  </div>
                  <div title="Device Uptime">
                    <span className="text-gray-400">Uptime:</span>
                    <p className="text-white font-medium">{device.uptime}</p>
                  </div>
                  <div title="Bandwidth (Mbps)">
                    <span className="text-gray-400">Bandwidth:</span>
                    <p className="text-white font-medium">{device.bandwidth} Mbps</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DeviceList;