// Responder types
export enum ResponderStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  OFFLINE = 'offline',
  ON_BREAK = 'on_break',
}

export enum ResponderType {
  POLICE = 'police',
  AMBULANCE = 'ambulance',
  FIRE = 'fire',
  DISASTER_RESPONSE = 'disaster_response',
  NGO_VOLUNTEER = 'ngo_volunteer',
}

export interface Responder {
  id: string;
  name: string;
  phone: string;
  email: string;
  organization: string;
  badgeId: string;
  responderType: ResponderType;
  status: ResponderStatus;
  location: {
    latitude: number;
    longitude: number;
  };
  currentIncidentId?: string;
  verified: boolean;
  approvedAt?: string;
  createdAt: string;
  avatar?: string;
  rating?: number;
  totalResponses?: number;
}

export interface Dispatch {
  id: string;
  incidentId: string;
  responderId: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  dispatchedAt: string;
  acceptedAt?: string;
  arrivedAt?: string;
  completedAt?: string;
  distanceKm?: number;
  estimatedArrivalTime?: number;
}

export interface ResponderDashboardData {
  responder: Responder;
  activeIncidents: Incident[];
  pendingAlerts: Incident[];
  completedToday: number;
  averageResponseTime: number;
}

import { Incident } from './incident';
