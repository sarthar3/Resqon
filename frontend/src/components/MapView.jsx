import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useState, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { connectWebSocket } from "../services/websocket";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png"
});

export default function MapView(){

  const [incidents,setIncidents] = useState([]);

  useEffect(()=>{

    fetch("http://localhost:8000/sos/")
      .then(res=>res.json())
      .then(data=>setIncidents(data));

    const ws = connectWebSocket((msg)=>{

      if(msg.type === "NEW_SOS"){
        setIncidents(prev => [...prev,msg.data]);
      }

    });

    return ()=> ws.close();

  },[]);


  return(

    <MapContainer
      center={[11.175,77.022]}
      zoom={13}
      style={{height:"600px",width:"100%"}}
    >

      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {incidents.map((sos)=>(

        <Marker
          key={sos.id}
          position={[sos.lat,sos.lng]}
        >

          <Popup>

            <b>SOS #{sos.id}</b><br/>
            Priority: {sos.priority}<br/>
            Status: {sos.status}

          </Popup>

        </Marker>

      ))}

    </MapContainer>

  )

}