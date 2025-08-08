import { NetworkDevice, NetworkLink, TrafficData, Alert, NetworkMetrics } from '../types/network';

export const mockDevices: NetworkDevice[] = [
  {
    id: 'router-1',
    name: 'Core Router',
    type: 'router',
    status: 'online',
    ip: '192.168.1.1',
    location: { x: 400, y: 200 },
    uptime: 99.9,
    cpuUsage: 45,
    memoryUsage: 62,
    bandwidth: 1000,
    connections: ['switch-1', 'switch-2', 'firewall-1']
  },
  {
    id: 'switch-1',
    name: 'Access Switch A',
    type: 'switch',
    status: 'online',
    ip: '192.168.1.10',
    location: { x: 200, y: 100 },
    uptime: 99.8,
    cpuUsage: 23,
    memoryUsage: 34,
    bandwidth: 1000,
    connections: ['router-1', 'server-1', 'server-2']
  },
  {
    id: 'switch-2',
    name: 'Access Switch B',
    type: 'switch',
    status: 'warning',
    ip: '192.168.1.11',
    location: { x: 600, y: 100 },
    uptime: 98.5,
    cpuUsage: 78,
    memoryUsage: 89,
    bandwidth: 1000,
    connections: ['router-1', 'server-3', 'ap-1']
  },
  {
    id: 'firewall-1',
    name: 'Perimeter Firewall',
    type: 'firewall',
    status: 'online',
    ip: '192.168.1.254',
    location: { x: 400, y: 350 },
    uptime: 99.95,
    cpuUsage: 56,
    memoryUsage: 71,
    bandwidth: 1000,
    connections: ['router-1']
  },
  {
    id: 'server-1',
    name: 'Web Server',
    type: 'server',
    status: 'online',
    ip: '192.168.1.100',
    location: { x: 100, y: 50 },
    uptime: 99.7,
    cpuUsage: 34,
    memoryUsage: 45,
    bandwidth: 1000,
    connections: ['switch-1']
  },
  {
    id: 'server-2',
    name: 'Database Server',
    type: 'server',
    status: 'critical',
    ip: '192.168.1.101',
    location: { x: 300, y: 50 },
    uptime: 95.2,
    cpuUsage: 91,
    memoryUsage: 95,
    bandwidth: 1000,
    connections: ['switch-1']
  },
  {
    id: 'server-3',
    name: 'File Server',
    type: 'server',
    status: 'online',
    ip: '192.168.1.102',
    location: { x: 700, y: 50 },
    uptime: 99.1,
    cpuUsage: 12,
    memoryUsage: 28,
    bandwidth: 1000,
    connections: ['switch-2']
  },
  {
    id: 'ap-1',
    name: 'WiFi Access Point',
    type: 'access-point',
    status: 'online',
    ip: '192.168.1.200',
    location: { x: 500, y: 50 },
    uptime: 98.8,
    cpuUsage: 67,
    memoryUsage: 43,
    bandwidth: 300,
    connections: ['switch-2']
  }
];

export const mockLinks: NetworkLink[] = [
  { source: 'router-1', target: 'switch-1', bandwidth: 1000, utilization: 45, status: 'active' },
  { source: 'router-1', target: 'switch-2', bandwidth: 1000, utilization: 78, status: 'congested' },
  { source: 'router-1', target: 'firewall-1', bandwidth: 1000, utilization: 23, status: 'active' },
  { source: 'switch-1', target: 'server-1', bandwidth: 1000, utilization: 34, status: 'active' },
  { source: 'switch-1', target: 'server-2', bandwidth: 1000, utilization: 89, status: 'congested' },
  { source: 'switch-2', target: 'server-3', bandwidth: 1000, utilization: 12, status: 'active' },
  { source: 'switch-2', target: 'ap-1', bandwidth: 300, utilization: 67, status: 'active' }
];

export const generateTrafficData = (): TrafficData[] => {
  const data: TrafficData[] = [];
  const now = new Date();
  
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60000); // 1 minute intervals
    const baseInbound = 150 + Math.sin(i * 0.2) * 50;
    const baseOutbound = 120 + Math.cos(i * 0.15) * 40;
    
    data.push({
      timestamp,
      inbound: Math.max(0, baseInbound + (Math.random() - 0.5) * 30),
      outbound: Math.max(0, baseOutbound + (Math.random() - 0.5) * 25),
      total: 0
    });
  }
  
  return data.map(d => ({ ...d, total: d.inbound + d.outbound }));
};

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    severity: 'critical',
    message: 'Database Server CPU usage exceeds 90%',
    timestamp: new Date(Date.now() - 300000),
    deviceId: 'server-2',
    acknowledged: false
  },
  {
    id: 'alert-2',
    severity: 'high',
    message: 'Access Switch B memory usage above threshold',
    timestamp: new Date(Date.now() - 600000),
    deviceId: 'switch-2',
    acknowledged: false
  },
  {
    id: 'alert-3',
    severity: 'medium',
    message: 'Network congestion detected on Router-Switch link',
    timestamp: new Date(Date.now() - 900000),
    deviceId: 'router-1',
    acknowledged: true
  },
  {
    id: 'alert-4',
    severity: 'low',
    message: 'WiFi Access Point firmware update available',
    timestamp: new Date(Date.now() - 1800000),
    deviceId: 'ap-1',
    acknowledged: false
  }
];

export const mockMetrics: NetworkMetrics = {
  totalDevices: mockDevices.length,
  onlineDevices: mockDevices.filter(d => d.status === 'online').length,
  totalBandwidth: 7300,
  usedBandwidth: 3245,
  packetsPerSecond: 12847,
  latency: 2.3
};