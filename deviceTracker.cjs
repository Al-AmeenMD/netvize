// Device tracker for connected WiFi devices (ARP scan + data usage)
// Requires: npm install systeminformation
// Note: For best results, run with sudo for full ARP table access

const si = require('systeminformation');
const { exec } = require('child_process');
const dns = require('dns');
const oui = require('oui');

const WIFI_INTERFACE = 'en0'; // Change if needed

// In-memory state
const devices = {}; // { mac: { ip, mac, firstSeen, lastSeen, rx_bytes, tx_bytes, lastRx, lastTx, name, vendor } }

function isValidMac(mac) {
  // Ignore broadcast, multicast, and all-zero MACs
  const lower = mac.toLowerCase();
  return !(
    lower === 'ff:ff:ff:ff:ff:ff' ||
    lower === '00:00:00:00:00:00' ||
    lower.startsWith('01:00:5e') || // multicast
    lower === '1:0:5e:0:0:fb'
  );
}

function isSpecialIp(ip) {
  // Ignore link-local, broadcast, and multicast
  return (
    ip.startsWith('169.254.') ||
    ip.endsWith('.255') ||
    ip.startsWith('224.')
  );
}

function parseArpTable(cb) {
  exec('arp -a', (err, stdout) => {
    if (err) return cb([]);
    const lines = stdout.split('\n');
    const found = [];
    for (const line of lines) {
      const match = line.match(/\((.*?)\) at ([\w:]+) /);
      if (match) {
        const ip = match[1];
        const mac = match[2].toLowerCase();
        if (isValidMac(mac) && !isSpecialIp(ip)) {
          found.push({ ip, mac });
        }
      }
    }
    cb(found);
  });
}

function lookupVendor(mac) {
  try {
    return oui(mac) || '';
  } catch {
    return '';
  }
}

function lookupHostname(ip, cb) {
  dns.reverse(ip, (err, hostnames) => {
    if (!err && hostnames && hostnames.length > 0) {
      cb(hostnames[0]);
    } else {
      cb('');
    }
  });
}


async function updateDeviceStats() {
  parseArpTable(async (arpDevices) => {
    const netStats = await si.networkConnections();
    const now = Date.now();
    for (const dev of arpDevices) {
      if (!devices[dev.mac]) {
        devices[dev.mac] = {
          ip: dev.ip,
          mac: dev.mac,
          firstSeen: now,
          lastSeen: now,
          rx_bytes: 0,
          tx_bytes: 0,
          lastRx: 0,
          lastTx: 0,
          name: '',
          vendor: lookupVendor(dev.mac)
        };
        // Do reverse DNS lookup for hostname
        lookupHostname(dev.ip, (hostname) => {
          if (hostname) {
            devices[dev.mac].name = hostname;
          }
        });
      } else {
        devices[dev.mac].lastSeen = now;
        // Optionally refresh name if not set
        if (!devices[dev.mac].name) {
          lookupHostname(dev.ip, (hostname) => {
            if (hostname) {
              devices[dev.mac].name = hostname;
            }
          });
        }
      }
    }
    // Remove stale devices (not seen for 5 min)
    for (const mac in devices) {
      if (now - devices[mac].lastSeen > 5 * 60 * 1000) {
        delete devices[mac];
      }
    }
    // Debug: log tracked devices
    console.log('Tracked devices:', Object.values(devices).map(d => ({ip: d.ip, mac: d.mac, name: d.name, vendor: d.vendor})));
  });
}

function getDeviceList() {
  // Return array with connection duration and usage
  const now = Date.now();
  return Object.values(devices).map(dev => ({
    id: dev.mac,
    ip: dev.ip,
    mac: dev.mac,
    name: dev.name || '',
    vendor: dev.vendor || '',
    firstSeen: dev.firstSeen,
    duration: Math.floor((now - dev.firstSeen) / 1000), // seconds
    rx_bytes: dev.rx_bytes,
    tx_bytes: dev.tx_bytes,
    connections: [] // legacy, not used here
  }));
}

function getDevicesAndLinks() {
  // Each device gets id = mac, and we infer all devices connect to the first device (router)
  const now = Date.now();
  const deviceArr = Object.values(devices).map(dev => ({
    id: dev.mac,
    ip: dev.ip,
    mac: dev.mac,
    name: dev.name || '',
    vendor: dev.vendor || '',
    firstSeen: dev.firstSeen,
    duration: Math.floor((now - dev.firstSeen) / 1000), // seconds
    rx_bytes: dev.rx_bytes,
    tx_bytes: dev.tx_bytes,
    connections: []
  }));
  // Heuristic: first device is router, all others connect to it
  let links = [];
  if (deviceArr.length > 1) {
    const routerId = deviceArr[0].id;
    links = deviceArr.slice(1).map(dev => ({
      source: routerId,
      target: dev.id,
      status: 'active',
      bandwidth: 1000,
      utilization: 10
    }));
  }
  return { devices: deviceArr, links };
}

module.exports = {
  updateDeviceStats,
  getDeviceList,
  getDevicesAndLinks
};
