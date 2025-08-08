import React from 'react';
import { Alert } from '../types/network';
import { AlertTriangle, CheckCircle, Clock, X, Wifi } from 'lucide-react';
import { format } from 'date-fns';

interface AlertsPanelProps {
  alerts: Alert[];
  onAcknowledgeAlert: (alertId: string) => void;
  onDismissAlert: (alertId: string) => void;
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts, onAcknowledgeAlert, onDismissAlert }) => {
  const getSeverityColor = (severity: string, message: string) => {
    if (message.startsWith('New device joined')) {
      return 'border-green-500 bg-green-500/10 text-green-500';
    }
    switch (severity) {
      case 'critical': return 'border-red-500 bg-red-500/10 text-red-400';
      case 'high': return 'border-orange-500 bg-orange-500/10 text-orange-400';
      case 'medium': return 'border-yellow-500 bg-yellow-500/10 text-yellow-400';
      case 'low': return 'border-blue-500 bg-blue-500/10 text-blue-400';
      default: return 'border-gray-500 bg-gray-500/10 text-gray-400';
    }
  };

  const getAlertIcon = (severity: string, message: string) => {
    if (message.startsWith('New device joined')) {
      return Wifi;
    }
    switch (severity) {
      case 'critical':
      case 'high': return AlertTriangle;
      case 'medium': return Clock;
      case 'low': return CheckCircle;
      default: return AlertTriangle;
    }
  };


  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high': return AlertTriangle;
      case 'medium': return Clock;
      case 'low': return CheckCircle;
      default: return AlertTriangle;
    }
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged);

  return (
    <div className="rounded-xl p-6 shadow-xl bg-gradient-to-br from-gray-900/90 to-gray-800/80 border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-red-400" /> Alerts
        </h3>
        {unacknowledgedAlerts.length > 0 && (
          <span className="bg-red-500/90 text-white text-xs px-3 py-1 rounded-full font-bold shadow">
            {unacknowledgedAlerts.length} new
          </span>
        )}
      </div>
      <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
        {unacknowledgedAlerts.map((alert, i) => {
          const Icon = getAlertIcon(alert.severity, alert.message);
          const isNewDevice = alert.message.startsWith('New device joined');
          let displayMsg = alert.message;
          if (isNewDevice) {
            displayMsg = alert.message.replace(/New device joined: ([^ ]+)/, 'New device joined: <span class="font-bold">$1</span>');
          }
          return (
            <div
              key={alert.id}
              className={`relative flex transition-all duration-300 border-l-4 rounded-lg shadow-lg bg-gradient-to-br from-gray-800/90 to-gray-700/80 ${
                isNewDevice ? 'border-green-400/80' : 'border-blue-400/80'
              }`}
              style={{ animation: 'fadeIn .4s cubic-bezier(.4,0,.2,1)' }}
            >
              <div className="flex-shrink-0 flex items-center px-4 py-3">
                <Icon className={`w-6 h-6 ${isNewDevice ? 'text-green-400' : 'text-blue-400'}`} />
              </div>
              <div className="flex-1 px-2 py-3">
                <p className="font-medium text-white" dangerouslySetInnerHTML={{__html: displayMsg}} />
                <p className="text-xs text-gray-400 mt-1">
                  {format(alert.timestamp, 'MMM dd, yyyy HH:mm:ss')}
                </p>
                {alert.deviceId && (
                  <p className="text-xs opacity-60 mt-1">Device: {alert.deviceId}</p>
                )}
              </div>
              <div className="flex flex-col gap-1 items-end justify-center px-3">
                <button
                  onClick={() => onAcknowledgeAlert(alert.id)}
                  className="p-1 hover:bg-green-500/10 rounded transition-colors"
                  title="Acknowledge"
                >
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </button>
                <button
                  onClick={() => onDismissAlert(alert.id)}
                  className="p-1 hover:bg-red-500/10 rounded transition-colors"
                  title="Dismiss"
                >
                  <X className="w-5 h-5 text-red-400" />
                </button>
              </div>
            </div>
          );
        })}

        {acknowledgedAlerts.length > 0 && (
          <>
            <div className="border-t border-gray-600 pt-3 mt-4">
              <h4 className="text-sm font-medium text-gray-400 mb-2">Acknowledged</h4>
            </div>
            {acknowledgedAlerts.map((alert) => {
              const Icon = getSeverityIcon(alert.severity);
              return (
                <div
                  key={alert.id}
                  className="flex items-center border-l-4 border-gray-600 bg-gray-700/60 rounded-lg p-3 opacity-80 shadow"
                  style={{ animation: 'fadeIn .4s cubic-bezier(.4,0,.2,1)' }}
                >
                  <Icon className="w-5 h-5 text-gray-400 mr-3" />
                  <div className="flex-1">
                    <p className="text-gray-200 text-sm">{alert.message}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(alert.timestamp, 'MMM dd, HH:mm')}
                    </p>
                  </div>
                  <button
                    onClick={() => onDismissAlert(alert.id)}
                    className="p-1 hover:bg-red-500/10 rounded transition-colors ml-2"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              );
            })}
          </>
        )}

        {alerts.length === 0 && (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-400">No alerts at this time</p>
            <p className="text-gray-500 text-sm">All systems operating normally</p>
          </div>
        )}
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  );
};

export default AlertsPanel;