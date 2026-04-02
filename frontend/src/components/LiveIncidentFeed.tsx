import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface Incident {
  id: string;
  priority: number;
  distance: number;
  timestamp: string;
  risk: number;
  type: string;
  location: string;
  status: string;
}

const LiveIncidentFeed: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [sortBy, setSortBy] = useState<string>('priority');

  useEffect(() => {
    // Fetch live incidents
    axios.get(`${import.meta.env.VITE_API_URL}/incidents/live`)
      .then((response) => setIncidents(response.data))
      .catch((error) => console.error('Error fetching live incidents:', error));
  }, []);

  const handleSort = (criteria: keyof Incident) => {
    setSortBy(criteria);
    const sortedIncidents = [...incidents].sort((a, b) => {
      if (criteria === 'priority') return b.priority - a.priority;
      if (criteria === 'distance') return a.distance - b.distance;
      if (criteria === 'timestamp') return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      if (criteria === 'risk') return b.risk - a.risk;
      return 0;
    });
    setIncidents(sortedIncidents);
  };

  return (
    <div className="live-incident-feed">
      <h1>Live Incident Feed</h1>

      <div className="sort-options">
        <label htmlFor="sort-select">Sort by:</label>
        <select
          id="sort-select"
          title="Sort incidents by criteria"
          value={sortBy}
          onChange={(e) => handleSort(e.target.value as keyof Incident)}
        >
          <option value="priority">Priority</option>
          <option value="distance">Distance</option>
          <option value="timestamp">Time</option>
          <option value="risk">Risk</option>
        </select>
      </div>

      <ul>
        {incidents.map((incident) => (
          <li key={incident.id} className="incident-item">
            <p><strong>ID:</strong> {incident.id}</p>
            <p><strong>Type:</strong> {incident.type}</p>
            <p><strong>Priority:</strong> {incident.priority}</p>
            <p><strong>Location:</strong> {incident.location}</p>
            <p><strong>Status:</strong> {incident.status}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LiveIncidentFeed;