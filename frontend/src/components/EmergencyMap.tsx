import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip, Circle } from 'react-leaflet';
import L from 'leaflet';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import 'leaflet/dist/leaflet.css';

interface EmergencyMapProps {
  incidents: Array<{
    id: string;
    location: string;
    priority: string;
    latitude: number;
    longitude: number;
    type: string;
    time: string;
  }>;
  responders?: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
  }>;
}

// Custom icons for different incident types
const getIncidentIcon = (priority: string) => {
  const colors = {
    CRITICAL: 'red',
    HIGH: 'orange',
    MEDIUM: 'yellow',
    LOW: 'green',
  };
  
  const colorMap = {
    red: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    orange: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    yellow: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    green: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  };

  const color = colors[priority as keyof typeof colors] || 'green';
  return new L.Icon({
    iconUrl: colorMap[color as keyof typeof colorMap],
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    shadowSize: [41, 41],
  });
};

const responderIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconSize: [23, 38],
  iconAnchor: [11, 38],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  shadowSize: [41, 41],
});

export const EmergencyMap = ({ incidents, responders = [] }: EmergencyMapProps) => {
  const [center, setCenter] = useState<[number, number]>([20.5937, 78.9629]); // India center
  const [highRiskZones, setHighRiskZones] = useState<Array<{ lat: number; lng: number; intensity: number }>>([]);

  // Calculate center based on incidents
  useEffect(() => {
    if (incidents.length > 0) {
      const avgLat = incidents.reduce((sum, inc) => sum + inc.latitude, 0) / incidents.length;
      const avgLng = incidents.reduce((sum, inc) => sum + inc.longitude, 0) / incidents.length;
      setCenter([avgLat, avgLng]);

      // Generate risk zones from incident density
      const zones = incidents
        .filter((inc) => inc.priority === 'CRITICAL' || inc.priority === 'HIGH')
        .map((inc) => ({
          lat: inc.latitude,
          lng: inc.longitude,
          intensity: inc.priority === 'CRITICAL' ? 0.8 : 0.5,
        }));
      setHighRiskZones(zones);
    }
  }, [incidents]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/10">
      <MapContainer
        center={center}
        zoom={9}
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* High Risk Zones */}
        {highRiskZones.map((zone, idx) => (
          <Circle
            key={`risk-${idx}`}
            center={[zone.lat, zone.lng]}
            radius={2000}
            color="#ef4444"
            weight={2}
            opacity={zone.intensity}
            fill={true}
            fillOpacity={0.15}
          >
            <Tooltip>🔥 High Risk Zone</Tooltip>
          </Circle>
        ))}

        {/* Incident Markers */}
        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={[incident.latitude, incident.longitude]}
            icon={getIncidentIcon(incident.priority)}
          >
            <Tooltip>
              <div className="text-xs whitespace-nowrap">
                <strong>{incident.type}</strong> • {incident.priority}
              </div>
            </Tooltip>
            <Popup>
              <div className="flex flex-col gap-1 text-xs">
                <strong className="text-sm">{incident.type}</strong>
                <p>{incident.location}</p>
                <div className="flex gap-2 items-center">
                  <span
                    className={`px-2 py-1 rounded text-white text-xs font-bold ${
                      incident.priority === 'CRITICAL'
                        ? 'bg-red-500'
                        : incident.priority === 'HIGH'
                        ? 'bg-orange-500'
                        : incident.priority === 'MEDIUM'
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                  >
                    {incident.priority}
                  </span>
                </div>
                <p className="text-gray-600">🕐 {incident.time}</p>
                <p className="text-gray-500">📍 {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Responder Markers */}
        {responders.map((responder) => (
          <CircleMarker
            key={responder.id}
            center={[20.5937 + Math.random() * 0.1, 78.9629 + Math.random() * 0.1]}
            radius={6}
            color="#3b82f6"
            weight={2}
            opacity={1}
            fill={true}
            fillOpacity={0.7}
            fillColor="#60a5fa"
          >
            <Tooltip>
              <div className="text-xs whitespace-nowrap">
                🚑 {responder.name} ({responder.status})
              </div>
            </Tooltip>
            <Popup>
              <div className="flex flex-col gap-2 text-xs">
                <strong className="text-sm">{responder.name}</strong>
                <p>Type: {responder.type}</p>
                <span
                  className={`px-2 py-1 rounded text-white text-xs font-bold ${
                    responder.status === 'available'
                      ? 'bg-green-500'
                      : responder.status === 'responding'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                >
                  {responder.status.toUpperCase()}
                </span>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Stats Overlay */}
      <div className="absolute top-4 left-4 z-10 space-y-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="backdrop-blur-xl bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 text-white text-xs"
        >
          <div className="font-bold">🚨 Active Incidents</div>
          <div className="text-sm">{incidents.length}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="backdrop-blur-xl bg-blue-500/10 border border-blue-500/30 rounded-lg px-3 py-2 text-white text-xs"
        >
          <div className="font-bold">🚑 Responders</div>
          <div className="text-sm">{responders.length}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="backdrop-blur-xl bg-orange-500/10 border border-orange-500/30 rounded-lg px-3 py-2 text-white text-xs"
        >
          <div className="font-bold">🔥 Risk Zones</div>
          <div className="text-sm">{highRiskZones.length}</div>
        </motion.div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white text-xs space-y-2"
        >
          <div className="font-bold mb-2">Map Legend</div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500"></div>
            <span>Critical</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-orange-500"></div>
            <span>High</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500"></div>
            <span>Low</span>
          </div>
          <div className="border-t border-white/10 pt-2 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500"></div>
              <span>Responder</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500/30 border border-red-500"></div>
              <span>Risk Zone</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Empty state */}
      {incidents.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-20">
          <div className="text-center">
            <div className="text-4xl mb-2">🗺️</div>
            <p className="text-white/60 text-sm">No active incidents</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyMap;
