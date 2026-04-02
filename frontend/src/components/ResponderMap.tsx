import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet"
import L from "leaflet"

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/64/64113.png",
  iconSize: [32, 32]
})

const responderIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [32, 32]
})

interface Props {
  citizenLocation: [number, number]
  responderLocation?: [number, number]
}

export default function ResponderMap({
  citizenLocation,
  responderLocation
}: Props) {

  return (

    <MapContainer
      center={citizenLocation}
      zoom={15}
      style={{ height: "400px", width: "100%" }}
    >

      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={citizenLocation} icon={userIcon}>
        <Popup>You are here</Popup>
      </Marker>

      {responderLocation && (
        <Marker position={responderLocation} icon={responderIcon}>
          <Popup>Responder approaching</Popup>
        </Marker>
      )}

    </MapContainer>

  )

}