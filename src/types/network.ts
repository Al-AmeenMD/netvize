export interface NetworkDevice {
  id: string;
  name: string;
  type: 'router' | 'switch' | 'server' | 'firewall' | 'access-point';
  status: 'online' | 'offline' | 'warning' | 'critical';
  ip: string;
  location: { x: number; y: number };
  uptime: number;
  cpuUsage: number;
  memoryUsage: number;
  bandwidth: number;
  connections: string[];
}

export interface NetworkLink {
  source: string;
  target: string;
  bandwidth: number;
  utilization: number;
  status: 'active' | 'inactive' | 'congested';
}

export interface TrafficData {
  timestamp: Date;
  inbound: number;
  outbound: number;
  total: number;
}

export interface NewDeviceAlert {
  type: 'new_device';
  mac: string;
  ip: string;
  name: string;
  timestamp: number;
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  deviceId?: string;
  acknowledged: boolean;
}

export interface NetworkMetrics {
  totalDevices: number;
  onlineDevices: number;
  totalBandwidth: number;
  usedBandwidth: number;
  latency: number; // Smoothed average for display
  latestLatency?: number; // Most recent raw value for spike warning
  connectionType: string;
  localIp: string;
  gatewayIp: string;
  subnet: string;
  uptimeSeconds: number;
}