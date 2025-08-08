import React, { useEffect, useState } from 'react';
import { Server } from 'lucide-react';

interface DeviceInfo {
  ip: string;
  mac: string;
  name?: string;
  vendor?: string;
  firstSeen: number;
  lastSeen: number;
  duration: number; // seconds
  rx_bytes: number;
  tx_bytes: number;
}

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [
    h > 0 ? `${h}h` : null,
    m > 0 ? `${m}m` : null,
    `${s}s`
  ].filter(Boolean).join(' ');
}

function formatBytes(bytes: number) {
  if (bytes > 1e9) return (bytes / 1e9).toFixed(2) + ' GB';
  if (bytes > 1e6) return (bytes / 1e6).toFixed(2) + ' MB';
  if (bytes > 1e3) return (bytes / 1e3).toFixed(2) + ' KB';
  return bytes + ' B';
}

const DeviceTable: React.FC = () => {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const fetchDevices = async () => {
      try {
        const backendHost = window.location.hostname;
        const url = `http://${backendHost}:8080/devices`;
        const res = await fetch(url, { cache: 'no-store' });
        const data = await res.json();
        setDevices(data);
      } catch (err) {
        console.error('Failed to fetch devices:', err);
      }
      timer = setTimeout(fetchDevices, 5000);
    };

    fetchDevices();
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="rounded-xl p-6 shadow-xl bg-gradient-to-br from-gray-900/90 to-gray-800/80 border border-gray-700 mt-8">
      <h3 className="text-xl font-bold text-white mb-6 tracking-tight flex items-center gap-2">
        <Server className="w-6 h-6 text-blue-400" /> Connected Devices
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-base text-gray-200 border-separate border-spacing-y-2">
          <thead>
            <tr className="bg-gray-800/80">
              <th className="px-6 py-3 text-left font-semibold text-gray-400" title="Device IP Address">IP</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-400" title="Device MAC Address">MAC</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-400" title="Device Name">Name</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-400" title="Connection Status">Status</th>
              <th className="px-6 py-3 text-left font-semibold text-gray-400" title="How long device has been connected">Connected</th>
            </tr>
          </thead>
          <tbody>
            {devices.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-6 text-gray-500">No devices detected</td></tr>
            ) : (
              devices.map(dev => {
                const now = Date.now();
                const age = (now - dev.lastSeen) / 1000;
                let status = 'Recently Seen', color = 'bg-yellow-500';
                if (age < 30) {
                  status = 'Online'; color = 'bg-green-500';
                }
                return (
                  <tr
                    key={dev.mac}
                    className="border-b border-gray-700 transition-all duration-300 hover:bg-blue-900/10 group"
                    style={{ transition: 'background 0.3s, box-shadow 0.3s' }}
                  >
                    <td className="px-6 py-3 font-mono text-base text-blue-200 whitespace-nowrap">{dev.ip}</td>
                    <td className="px-6 py-3 font-mono text-base text-purple-200 whitespace-nowrap">{dev.mac}</td>
                    <td className="px-6 py-3 text-white font-medium">{dev.name || '-'}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-block w-3 h-3 rounded-full mr-2 align-middle ${color}`}></span>
                      <span className="font-semibold text-xs uppercase tracking-wide text-gray-300">{status}</span>
                    </td>
                    <td className="px-6 py-3 text-gray-300">{formatDuration(dev.duration)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeviceTable;
