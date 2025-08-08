import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { NetworkDevice, NetworkLink } from '../types/network';
import { Server, Router, Wifi, Shield, HardDrive } from 'lucide-react';

interface NetworkTopologyProps {
  devices: NetworkDevice[];
  links: NetworkLink[];
  onDeviceSelect: (device: NetworkDevice) => void;
}

const NetworkTopology: React.FC<NetworkTopologyProps> = ({ devices, links, onDeviceSelect }) => {
  const svgRef = useRef<SVGSVGElement>(null);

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
      case 'online': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'critical': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getLinkColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'congested': return '#f59e0b';
      case 'inactive': return '#6b7280';
      default: return '#6b7280';
    }
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 400;

    const g = svg.append('g');

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Create links
    const linkSelection = g.selectAll('.link')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('stroke', d => getLinkColor(d.status))
      .attr('stroke-width', d => Math.max(1, d.utilization / 20))
      .attr('stroke-opacity', 0.6);

    // Create device nodes
    const nodeSelection = g.selectAll('.node')
      .data(devices)
      .enter()
      .append('g')
      .attr('class', 'node')
      .style('cursor', 'pointer')
      .on('click', (event, d) => onDeviceSelect(d));

    // Add device circles
    nodeSelection.append('circle')
      .attr('r', 20)
      .attr('fill', d => getStatusColor(d.status))
      .attr('stroke', '#1f2937')
      .attr('stroke-width', 2)
      .style('filter', 'drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))');

    // Add device labels
    nodeSelection.append('text')
      .attr('dy', 35)
      .attr('text-anchor', 'middle')
      .attr('fill', '#f9fafb')
      .attr('font-size', '12px')
      .attr('font-weight', '500')
      .text(d => d.name);

    // Add status indicators
    nodeSelection.append('circle')
      .attr('r', 6)
      .attr('cx', 15)
      .attr('cy', -15)
      .attr('fill', d => getStatusColor(d.status))
      .attr('stroke', '#1f2937')
      .attr('stroke-width', 1)
      .style('filter', 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))');

    // Position nodes and links
    const updatePositions = () => {
      linkSelection
        .attr('x1', d => {
          const source = devices.find(device => device.id === d.source);
          return source ? source.location.x : 0;
        })
        .attr('y1', d => {
          const source = devices.find(device => device.id === d.source);
          return source ? source.location.y : 0;
        })
        .attr('x2', d => {
          const target = devices.find(device => device.id === d.target);
          return target ? target.location.x : 0;
        })
        .attr('y2', d => {
          const target = devices.find(device => device.id === d.target);
          return target ? target.location.y : 0;
        });

      nodeSelection.attr('transform', d => `translate(${d.location.x}, ${d.location.y})`);
    };

    updatePositions();

    // Add drag behavior
    const drag = d3.drag<SVGGElement, NetworkDevice>()
      .on('drag', (event, d) => {
        d.location.x = event.x;
        d.location.y = event.y;
        updatePositions();
      });

    nodeSelection.call(drag);

  }, [devices, links, onDeviceSelect]);

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-white mb-4">Network Topology</h3>
      <div className="bg-gray-900 rounded-lg overflow-hidden">
        <svg
          ref={svgRef}
          width="100%"
          height="400"
          viewBox="0 0 800 400"
          className="bg-gray-900"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className="text-gray-300">Online</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span className="text-gray-300">Warning</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className="text-gray-300">Critical</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
          <span className="text-gray-300">Offline</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkTopology;