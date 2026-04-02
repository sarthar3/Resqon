// Admin types
export interface AdminStats {
  totalIncidents: number;
  pendingIncidents: number;
  totalResponders: number;
  activeResponders: number;
  averageResponseTime: number;
  criticalIncidentsToday: number;
}

export interface SystemHealth {
  apiStatus: 'healthy' | 'degraded' | 'down';
  databaseStatus: 'healthy' | 'degraded' | 'down';
  websocketStatus: 'healthy' | 'degraded' | 'down';
  lastCheck: string;
  uptime: number;
}

export interface IncidentTrend {
  date: string;
  count: number;
  resolved: number;
  pending: number;
}

export interface RiskZone {
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  incidentCount: number;
  lastIncident: string;
}

export interface ResponderEfficiency {
  responderId: string;
  responderName: string;
  totalResponses: number;
  averageResponseTime: number;
  completionRate: number;
  rating: number;
}
