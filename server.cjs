// Simple Node.js backend to stream WiFi (network interface) traffic stats
// Requires: npm install express ws systeminformation

const express = require('express');
const WebSocket = require('ws');
const si = require('systeminformation');

const PORT = 8080;
const WIFI_INTERFACE = 'en0'; // Change this if your WiFi interface is different

const app = express();
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Traffic backend running on http://0.0.0.0:${PORT}`);
});

const wss = new WebSocket.Server({ server });

let lastStats = null;

async function getNetworkStats() {
  const netStats = await si.networkStats(WIFI_INTERFACE);
  if (netStats && netStats.length > 0) {
    return {
      rx_bytes: netStats[0].rx_bytes,
      tx_bytes: netStats[0].tx_bytes,
      timestamp: Date.now(),
    };
  }
  return null;
}

wss.on('connection', ws => {
  ws.send(JSON.stringify({ type: 'info', message: 'Connected to traffic backend.' }));
  let interval = setInterval(async () => {
    const stats = await getNetworkStats();
    if (lastStats && stats) {
      const delta_rx = stats.rx_bytes - lastStats.rx_bytes;
      const delta_tx = stats.tx_bytes - lastStats.tx_bytes;
      const delta_time = (stats.timestamp - lastStats.timestamp) / 1000;
      ws.send(JSON.stringify({
        type: 'traffic',
        inbound: delta_rx / delta_time, // bytes/sec
        outbound: delta_tx / delta_time, // bytes/sec
        timestamp: stats.timestamp
      }));
    }
    lastStats = stats;
  }, 1000);

  ws.on('close', () => clearInterval(interval));
});

app.get('/', (req, res) => {
  res.send('WiFi Traffic Backend Running');
});
