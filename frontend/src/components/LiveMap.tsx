import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const LiveMap: React.FC = () => {
  const sosMarkers = [
    { id: 1, position: [11.0168, 76.9558], description: 'Fire Emergency' },
    { id: 2, position: [11.0183, 76.9565], description: 'Medical Emergency' },
  ];

  const responderMarkers = [
    { id: 1, position: [11.0175, 76.9545], name: 'Responder 1' },
    { id: 2, position: [11.0190, 76.9570], name: 'Responder 2' },
  ];

  return (
    <MapContainer center={[11.0168, 76.9558]} zoom={13} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
      />

      {/* SOS Markers */}
      {sosMarkers.map((marker) => (
        <Marker key={marker.id} position={marker.position}>
          <Popup>{marker.description}</Popup>
        </Marker>
      ))}

      {/* Responder Markers */}
      {responderMarkers.map((marker) => (
        <Marker key={marker.id} position={marker.position}>
          <Popup>{marker.name}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default LiveMap;