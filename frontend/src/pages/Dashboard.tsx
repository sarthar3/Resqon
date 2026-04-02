import { useEffect, useState } from "react"
import { fetchSOS } from "../api"

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle
} from "react-leaflet"

import "leaflet/dist/leaflet.css"

import { PieChart, Pie, Cell, Tooltip } from "recharts"

import HeatmapLayer from "../components/HeatmapLayer"

import L from "leaflet"

const responderIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/2967/2967350.png",
  iconSize: [35,35]
})

export default function Dashboard() {

  const [alerts,setAlerts] = useState([])
  const [riskZones,setRiskZones] = useState([])
  const [chat,setChat] = useState([])
  const [message,setMessage] = useState("")
  const [connected,setConnected] = useState(false)
  const [responder,setResponder] = useState(null)

  useEffect(()=>{

    loadAlerts()
    loadRiskZones()
    connectWebSocket()

  },[])

  const loadAlerts = async ()=>{

    try{

      const data = await fetchSOS()

      setAlerts(data || [])

    }catch(err){

      console.log("Alert load error",err)

    }

  }

  const loadRiskZones = async ()=>{

    try{

      const res = await fetch("http://127.0.0.1:8000/api/analytics/risk-zones")

      const data = await res.json()

      setRiskZones(data.zones || [])

    }catch(e){

      console.log("Risk zone error")

    }

  }

  const connectWebSocket = ()=>{

    const ws = new WebSocket("ws://127.0.0.1:8000/ws")

    ws.onopen = ()=>{

      setConnected(true)

    }

    ws.onmessage = (event)=>{

      const msg = JSON.parse(event.data)

      if(msg.type==="NEW_SOS"){

        setAlerts(prev=>[...prev,msg.data])

      }

      if(msg.type==="responder_location"){

        setResponder([
          msg.latitude,
          msg.longitude
        ])

      }

    }

    ws.onclose = ()=>{

      setConnected(false)

    }

  }

  const sendChat = ()=>{

    if(!message) return

    const aiResponse = `AI Decision

Priority: HIGH
Recommended Team: Ambulance Unit 3
Estimated Arrival: 5 minutes`

    setChat([
      ...chat,
      {role:"user",text:message},
      {role:"ai",text:aiResponse}
    ])

    setMessage("")

  }

  const chartData = [

    {name:"Medical",value:4},
    {name:"Fire",value:2},
    {name:"Accident",value:3}

  ]

  const COLORS = ["#ef4444","#f97316","#3b82f6"]

  const heatPoints = alerts.map(a=>[
    a.lat,
    a.lng,
    0.5
  ])

  const center = alerts.length
  ? [alerts[0].lat,alerts[0].lng]
  : [13.0827,80.2707]

  return(

    <div className="p-6">

      <h1>🚨 RESQON Emergency Command Center</h1>

      <p>
        WebSocket: {connected ? "🟢 Connected":"🔴 Disconnected"}
      </p>

      {/* STATS */}

      <div className="flex gap-6 mb-5">

        <div>🚨 Active Incidents: {alerts.length}</div>

        <div>🚑 Responders Available: 5</div>

        <div>✅ Resolved Today: 12</div>

      </div>

      {/* MAP */}

      <h2>🗺 Live Emergency Map</h2>

      <MapContainer
        center={center}
        zoom={12}
        style={{height:"450px",marginBottom:"40px"}}
      >

        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* INCIDENT MARKERS */}

        {alerts.map((a,i)=>(

          <Marker
            key={i}
            position={[a.lat,a.lng]}
          >

            <Popup>

              <b>Emergency</b><br/>

              Risk: {a.risk}<br/>

              Priority: {a.priority}

            </Popup>

          </Marker>

        ))}

        {/* RISK ZONES */}

        {riskZones.map((z,i)=>(

          <Circle
            key={i}
            center={[z[0],z[1]]}
            radius={500}
            pathOptions={{color:"red"}}
          />

        ))}

        {/* HEATMAP */}

        <HeatmapLayer points={heatPoints}/>

        {/* RESPONDER VEHICLE */}

        {responder &&(

          <Marker
            position={responder}
            icon={responderIcon}
          >

            <Popup>

              🚑 Responder moving to incident

            </Popup>

          </Marker>

        )}

      </MapContainer>

      {/* INCIDENT TABLE */}

      <h2>📋 Active Emergencies</h2>

      <table border="1" width="100%" className="mb-10">

        <thead>

          <tr>
            <th>ID</th>
            <th>Risk</th>
            <th>Priority</th>
          </tr>

        </thead>

        <tbody>

          {alerts.map((a,i)=>(

            <tr key={i}>

              <td>{i+1}</td>

              <td>{a.risk}</td>

              <td>{a.priority}</td>

            </tr>

          ))}

        </tbody>

      </table>

      {/* DATA VISUALIZATION */}

      <h2>📊 Emergency Statistics</h2>

      <PieChart width={300} height={300}>

        <Pie
          data={chartData}
          dataKey="value"
          outerRadius={100}
        >

          {chartData.map((entry,index)=>(

            <Cell
              key={index}
              fill={COLORS[index]}
            />

          ))}

        </Pie>

        <Tooltip/>

      </PieChart>

      {/* AI ASSISTANT */}

      <h2>🤖 AI Responder Assistant</h2>

      <div className="border border-gray-300 p-2.5 h-48 overflow-auto mb-2.5">

        {chat.map((c,i)=>(

          <p key={i}>
            <b>{c.role}:</b> {c.text}
          </p>

        ))}

      </div>

      <input
        value={message}
        onChange={(e)=>setMessage(e.target.value)}
        placeholder="Ask AI about emergency response..."
        className="mr-2.5"
      />

      <button onClick={sendChat}>
        Ask AI
      </button>

    </div>

  )

}