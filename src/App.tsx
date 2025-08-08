import React, { useState, useEffect } from 'react';
import NetworkTopology from './components/NetworkTopology';
import TrafficChart from './components/TrafficChart';
import DeviceList from './components/DeviceList';
import AlertsPanel from './components/AlertsPanel';
import MetricsPanel from './components/MetricsPanel';
import DeviceTable from './components/DeviceTable';
import { 
  mockDevices, 
  mockLinks, 
  generateTrafficData, 
  mockAlerts, 
  mockMetrics 
} from './data/mockData';
import { NetworkDevice, Alert, TrafficData, NetworkMetrics } from './types/network';
import { useWebSocket } from './hooks/useWebSocket';
import { Activity, Wifi, AlertTriangle, Settings, RefreshCw } from 'lucide-react';

function App() {
  const [devices, setDevices] = useState<NetworkDevice[]>([]);
  const [links, setLinks] = useState<NetworkLink[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<NetworkDevice | null>(null);
  const [alerts, setAlerts] = useState(mockAlerts);

  // Poll /alerts for new device alerts
  useEffect(() => {
    const isMounted = { current: true };
    const prevAlertIds = { current: new Set<string>() };
    async function pollAlerts() {
      try {
        const backendHost = window.location.hostname;
        const url = `http://${backendHost}:8080/alerts`;
        const res = await fetch(url, { cache: 'no-store' });
        const newAlerts = await res.json();
        if (Array.isArray(newAlerts) && newAlerts.length > 0) {
          const formatted = newAlerts.map((a: any) => ({
            id: `${a.mac}-${a.timestamp}`,
            severity: 'low' as const,
            message: a.type === 'new_device'
              ? `New device joined: ${a.name || a.mac} (${a.ip})`
              : `Device connected: ${a.name || a.mac} (${a.ip})`,
            timestamp: new Date(a.timestamp),
            acknowledged: false
          }));
          // Play sound for new alerts only
          const newIds = formatted.map(a => a.id).filter(id => !prevAlertIds.current.has(id));
          if (newIds.length > 0) {
            const audio = new window.Audio('/src/assets/new-device.mp3');
            audio.play();
          }
          formatted.forEach(a => prevAlertIds.current.add(a.id));
          if (isMounted.current) setAlerts(prev => [...formatted, ...prev]);
        }
      } catch {}
      setTimeout(pollAlerts, 5000);
    }
    pollAlerts();
    return () => { isMounted.current = false; };
  }, []);
  const [trafficData, setTrafficData] = useState<TrafficData[]>([]);
  const [metrics, setMetrics] = useState<NetworkMetrics>({
    totalDevices: 32, 
    onlineDevices: 0, 
    totalBandwidth: 0,
    usedBandwidth: 0,
    latency: 0,
    latencyAvg: 0,
    connectionType: '',
    localIp: '',
    gatewayIp: '',
    subnet: '',
    uptimeSeconds: 0
  });
  const [bandwidthHistory, setBandwidthHistory] = useState<number[]>([]);

  // Fetch real network metrics
  // Fetch real devices and links from backend
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const backendHost = window.location.hostname;
        const url = `http://${backendHost}:8080/devices`;
        const res = await fetch(url, { cache: 'no-store' });
        const data = await res.json();
        if (Array.isArray(data.devices)) setDevices(data.devices);
        if (Array.isArray(data.links)) setLinks(data.links);
      } catch (err) {
        // fallback to mock data on error
        setDevices(mockDevices);
        setLinks(mockLinks);
      }
    };
    fetchDevices();
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const fetchMetrics = async () => {
      try {
        const backendHost = window.location.hostname;
        const url = `http://${backendHost}:8080/network-metrics`;
        const res = await fetch(url, { cache: 'no-store' });
        const data = await res.json();
        // Map backend fields to NetworkMetrics
        const usedMbps = Math.round(((data.rx_bps + data.tx_bps) * 8 / 1_000_000) * 100) / 100;
        const maxMbps = data.maxBandwidthMbps || 300;
        const latency = typeof data.latency === 'number' ? data.latency : 0;
        const latencyAvg = typeof data.latencyAvg === 'number' ? data.latencyAvg : latency;
        setMetrics({
          totalDevices: 32,
          onlineDevices: data.totalDevices,
          totalBandwidth: maxMbps,
          usedBandwidth: usedMbps,
          latency: latencyAvg, // Use backend-provided smoothed value for display
          latestLatency: latency, // Raw latest sample from backend
          connectionType: data.connectionType || '',
          localIp: data.localIp || '',
          gatewayIp: data.gatewayIp || '',
          subnet: data.subnet || '',
          uptimeSeconds: data.uptimeSeconds || 0
        });
        setBandwidthHistory(prev => {
          const next = [...prev, usedMbps];
          return next.length > 30 ? next.slice(-30) : next;
        });
      } catch (err) {
        // fallback to mockMetrics on error
        setMetrics({
      ...mockMetrics,
      totalDevices: 32 // Always show the correct max supported devices
    });
      }
      timer = setTimeout(fetchMetrics, 5000);
    };
    fetchMetrics();
    return () => clearTimeout(timer);
  }, []);

  const [lastUpdate, setLastUpdate] = useState(new Date());

  const { isConnected } = useWebSocket({
    url: `ws://${window.location.hostname}:8080`,
    onMessage: (data) => {
      if (data.type === 'traffic') {
        setTrafficData(prev => {
          const newEntry = {
            timestamp: new Date(data.timestamp),
            inbound: (data.inbound * 8) / 1_000_000, // bytes/sec to Mbps
            outbound: (data.outbound * 8) / 1_000_000, // bytes/sec to Mbps
            total: ((data.inbound + data.outbound) * 8) / 1_000_000
          };
          // Keep last 30 entries (30 seconds)
          const updated = [...prev, newEntry].slice(-30);
          return updated;
        });
        setLastUpdate(new Date());
      }
    }
  });



  const handleDeviceSelect = (device: NetworkDevice) => {
    setSelectedDevice(device);
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
  };

  const handleDismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const refreshData = () => {
    setTrafficData([]); // Clear chart, will refill as new data arrives
    setLastUpdate(new Date());
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);

  const alertsPanelRef = React.useRef<HTMLDivElement>(null);
  const handleScrollToAlerts = () => {
    if (alertsPanelRef.current) {
      alertsPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="backdrop-blur-xl bg-gradient-to-br from-gray-900/95 to-gray-800/90 border-b border-gray-700/80 shadow-lg px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <Activity className="w-12 h-12 text-blue-400 drop-shadow" />
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white drop-shadow">NetVize</h1>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <span className={`flex items-center gap-1 px-3 py-1 rounded-full font-semibold text-xs uppercase tracking-wide shadow border border-gray-600/70 ${isConnected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                <span className={`inline-block w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></span>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            {unacknowledgedAlerts.length > 0 && (
              <button
                onClick={handleScrollToAlerts}
                className="flex items-center gap-2 bg-red-500/20 text-red-400 px-4 py-1.5 rounded-full font-semibold shadow outline-none focus:ring-2 focus:ring-red-400/60 hover:bg-red-500/30 transition"
                aria-label="Jump to alerts section"
                tabIndex={0}
              >
                <AlertTriangle className="w-5 h-5" />
                <span className="text-base">{unacknowledgedAlerts.length} Alerts</span>
              </button>
            )}
            <button
              onClick={refreshData}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg font-semibold text-white shadow transition-colors text-base"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Refresh</span>
            </button>
            <div className="text-sm text-gray-400 font-mono ml-2">
              Last update: <span className="text-gray-200">{lastUpdate.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-gray-700/60" />
      </header>

      {/* Main Content */}
      <main className="p-6">
        {/* Top Row - Metrics */}
        <div className="mb-6">
          <MetricsPanel
            metrics={{ ...metrics, latency: metrics.latency, latestLatency: metrics.latestLatency }}
            bandwidthHistory={bandwidthHistory}
          />
        </div>

        {/* Middle Row - Network Topology */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-6">
          {/* <div className="xl:col-span-3">
            <NetworkTopology
              devices={devices}
              links={links}
              onDeviceSelect={handleDeviceSelect}
            />
          </div> */}
          {/* <div>
            <DeviceList
              devices={devices}
              selectedDevice={selectedDevice}
              onDeviceSelect={handleDeviceSelect}
            />
          </div> */}
        </div>

        {/* Bottom Row - Traffic Chart and Alerts */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <TrafficChart data={trafficData} />
          </div>
          <div>
            <div ref={alertsPanelRef} tabIndex={-1} aria-label="Alerts Panel">
              <AlertsPanel
                alerts={alerts}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onDismissAlert={handleDismissAlert}
              />
            </div>
          </div>
        </div>

        {/* Connected Devices Section */}
        <DeviceTable />
      </main>
    </div>
  );
}

export default App;