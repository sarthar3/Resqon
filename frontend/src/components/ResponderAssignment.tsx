import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Incident {
  id: string;
  description: string;
  priority: number;
}

interface Responder {
  id: string;
  name: string;
  role: string;
}

const ResponderAssignment: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [responders, setResponders] = useState<Responder[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null);
  const [selectedResponder, setSelectedResponder] = useState<string | null>(null);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/incidents/active`)
      .then((response) => setIncidents(response.data))
      .catch((error) => console.error('Error fetching incidents:', error));

    axios.get(`${import.meta.env.VITE_API_URL}/responders/available`)
      .then((response) => setResponders(response.data))
      .catch((error) => console.error('Error fetching responders:', error));
  }, []);

  const handleAssignment = () => {
    if (!selectedIncident || !selectedResponder) {
      alert('Please select both an incident and a responder.');
      return;
    }

    axios.post(`${import.meta.env.VITE_API_URL}/incident/assign`, {
      incidentId: selectedIncident,
      responderId: selectedResponder,
    })
      .then(() => {
        alert('Responder assigned successfully!');
        setSelectedIncident(null);
        setSelectedResponder(null);
      })
      .catch((error) => {
        console.error('Error assigning responder:', error);
        alert('Failed to assign responder.');
      });
  };

  return (
    <div className="responder-assignment">
      <h1>Responder Assignment</h1>

      <div>
        <label htmlFor="incident">Select Incident:</label>
        <select
          id="incident"
          value={selectedIncident || ''}
          onChange={(e) => setSelectedIncident(e.target.value)}
        >
          <option value="">-- Select an Incident --</option>
          {incidents.map((incident) => (
            <option key={incident.id} value={incident.id}>
              {incident.description} (Priority: {incident.priority})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="responder">Select Responder:</label>
        <select
          id="responder"
          value={selectedResponder || ''}
          onChange={(e) => setSelectedResponder(e.target.value)}
        >
          <option value="">-- Select a Responder --</option>
          {responders.map((responder) => (
            <option key={responder.id} value={responder.id}>
              {responder.name} (Role: {responder.role})
            </option>
          ))}
        </select>
      </div>

      <button onClick={handleAssignment}>Assign Responder</button>
    </div>
  );
};

export default ResponderAssignment;