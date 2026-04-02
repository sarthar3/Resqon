import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Incident } from '@/types/incident';
import { Responder } from '@/types/responder';

interface MapViewProps {
  center?: [number, number];
  zoom?: number;
  incidents?: Incident[];
  responders?: Responder[];
  userLocation?: { latitude: number; longitude: number };
  onIncidentClick?: (incident: Incident) => void;
  onResponderClick?: (responder: Responder) => void;
  showRiskZones?: boolean;
}

const getIncidentIcon = (priority: string) => {
  const iconMap = {
    critical: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    high: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
    medium: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    low: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  };

  return new L.Icon({
    iconUrl: iconMap[priority as keyof typeof iconMap] || iconMap.low,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const responderIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

export const MapView = ({
  center = [20.5937, 78.9629],
  zoom = 10,
  incidents = [],
  responders = [],
  userLocation,
  onIncidentClick,
  onResponderClick,
  showRiskZones = false,
}: MapViewProps) => {
  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* User Location */}
      {userLocation && (
        <Marker
          position={[userLocation.latitude, userLocation.longitude]}
          icon={userIcon}
        >
          <Popup>📍 Your Location</Popup>
        </Marker>
      )}

      {/* Incidents */}
      {incidents.map((incident) => (
        <Marker
          key={incident.id}
          position={[incident.location.latitude, incident.location.longitude]}
          icon={getIncidentIcon(incident.priority)}
          eventHandlers={
            onIncidentClick
              ? {
                  click: () => onIncidentClick(incident),
                }
              : {}
          }
        >
          <Popup>
            <div className="flex flex-col gap-2">
              <strong>{incident.title}</strong>
              <p className="text-sm">{incident.description}</p>
              <span className="text-xs">{incident.priority.toUpperCase()}</span>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Responders */}
      {responders.map((responder) => (
        <Marker
          key={responder.id}
          position={[responder.location.latitude, responder.location.longitude]}
          icon={responderIcon}
          eventHandlers={
            onResponderClick
              ? {
                  click: () => onResponderClick(responder),
                }
              : {}
          }
        >
          <Popup>
            <div className="flex flex-col gap-2">
              <strong>🚑 {responder.name}</strong>
              <p className="text-sm">{responder.responderType}</p>
              <span className={`text-xs ${responder.status === 'available' ? 'text-green-600' : 'text-gray-600'}`}>
                {responder.status}
              </span>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Risk Zones (if enabled) */}
      {showRiskZones && (
        <>
          <Circle
            center={[20.5937, 78.9629]}
            radius={5000}
            color="red"
            weight={2}
            opacity={0.3}
            fill={true}
            fillOpacity={0.1}
          >
            <Popup>High Risk Zone</Popup>
          </Circle>
        </>
      )}
    </MapContainer>
  );
};

export default MapView;
