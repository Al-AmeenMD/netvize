import React from 'react';
import { NetworkMetrics } from '../types/network';
import { Activity, Zap, Server, Wifi, Clock } from 'lucide-react';
import Sparkline from './Sparkline';

interface MetricsPanelProps {
  metrics: NetworkMetrics;
  bandwidthHistory?: number[];
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics, bandwidthHistory }) => {
  const bandwidthUtilization = (metrics.usedBandwidth / metrics.totalBandwidth) * 100;

  function formatUptime(seconds: number) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  }

  return (
    <div className="rounded-xl p-6 shadow-xl bg-gradient-to-br from-gray-900/90 to-gray-800/80 border border-gray-700">
      <h3 className="text-2xl font-bold text-white mb-6 tracking-tight flex items-center gap-2">
        <Activity className="w-6 h-6 text-blue-400" /> Network Metrics
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
        {/* Bandwidth Usage Card */}
        <div className="col-span-1 xl:col-span-2 bg-gradient-to-br from-green-900/60 to-gray-800/70 rounded-lg p-6 shadow flex flex-col justify-between relative overflow-hidden group">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-6 h-6 text-green-400" />
            <span className="text-lg font-semibold text-green-100">Bandwidth Usage</span>
            <span className="ml-auto text-xs text-gray-400" title="Current Mbps / Max Mbps">{metrics.usedBandwidth} / {metrics.totalBandwidth} Mbps</span>
          </div>
          <div className="w-full bg-gray-700/60 rounded-full h-4 mb-2">
            <div
              className={`h-4 rounded-full transition-all duration-300 ${
                bandwidthUtilization > 80 ? 'bg-red-500' :
                bandwidthUtilization > 60 ? 'bg-yellow-400' : 'bg-green-400'
              }`}
              style={{ width: `${bandwidthUtilization}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-2xl font-bold tracking-tight" style={{ color: bandwidthUtilization > 80 ? '#f87171' : bandwidthUtilization > 60 ? '#facc15' : '#4ade80' }}>
              {Math.round(bandwidthUtilization)}%
            </span>
            <span className="text-xs text-gray-400">of max bandwidth</span>
          </div>
          {bandwidthHistory && bandwidthHistory.length > 1 && (
            <div className="mt-4">
              <Sparkline data={bandwidthHistory} width={200} height={40} color="#4ade80" background="none" />
              <div className="text-xs text-gray-400 mt-1">Bandwidth trend (Mbps, last 30s)</div>
            </div>
          )}
        </div>
        {/* Devices Connected */}
        <div className="bg-gradient-to-br from-blue-900/60 to-gray-800/70 rounded-lg p-6 shadow flex flex-col items-start justify-center relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-2">
            <Server className="w-5 h-5 text-blue-400" />
            <span className="text-base font-semibold text-blue-100">Devices Connected</span>
          </div>
          <span className="text-3xl font-bold text-white tracking-tight">{metrics.onlineDevices}</span>
        </div>
        {/* Latency (Smoothed) */}
        <div className="bg-gradient-to-br from-yellow-900/60 to-gray-800/70 rounded-lg p-6 shadow flex flex-col items-start justify-center relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-yellow-300" />
            <span className="text-base font-semibold text-yellow-100">Latency</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold tracking-tight ${metrics.latency > 10 ? 'text-red-400' : metrics.latency > 5 ? 'text-yellow-400' : 'text-green-400'}`}>{
              typeof metrics.latency === 'number' && !isNaN(metrics.latency)
                ? Math.round(metrics.latency) + ' ms'
                : '-- ms'
            }</span>
            {metrics.latestLatency && metrics.latestLatency > 2 * metrics.latency && metrics.latestLatency > 100 && (
              <span className="ml-1" title={`Recent spike: ${metrics.latestLatency} ms`}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="orange" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </span>
            )}
          </div>
        </div>
        {/* Connection Type */}
        <div className="bg-gradient-to-br from-purple-900/60 to-gray-800/70 rounded-lg p-6 shadow flex flex-col items-start justify-center relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-2">
            <Wifi className="w-5 h-5 text-purple-400" />
            <span className="text-base font-semibold text-purple-100">Connection Type</span>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">{metrics.connectionType}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Local IP */}
        <div className="bg-gray-800/80 rounded-lg p-4 flex flex-col items-start justify-center border border-gray-700">
          <span className="text-xs text-gray-400 mb-1">Local IP</span>
          <span className="text-lg font-mono text-white">{metrics.localIp}</span>
        </div>
        {/* Gateway IP */}
        <div className="bg-gray-800/80 rounded-lg p-4 flex flex-col items-start justify-center border border-gray-700">
          <span className="text-xs text-gray-400 mb-1">Gateway IP</span>
          <span className="text-lg font-mono text-white">{metrics.gatewayIp}</span>
        </div>
        {/* Subnet Mask */}
        <div className="bg-gray-800/80 rounded-lg p-4 flex flex-col items-start justify-center border border-gray-700">
          <span className="text-xs text-gray-400 mb-1">Subnet Mask</span>
          <span className="text-lg font-mono text-white">{metrics.subnet}</span>
        </div>
        {/* Uptime */}
        <div className="bg-gray-800/80 rounded-lg p-4 flex flex-col items-start justify-center border border-gray-700">
          <span className="text-xs text-gray-400 mb-1">Uptime</span>
          <span className="text-lg font-mono text-white">{formatUptime(metrics.uptimeSeconds)}</span>
        </div>
      </div>
    </div>
  );
};

export default MetricsPanel;