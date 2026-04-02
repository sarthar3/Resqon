// Incident and SOS types
export enum IncidentStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CANCELLED = 'cancelled',
}

export enum EmergencyType {
  MEDICAL = 'medical',
  FIRE = 'fire',
  ACCIDENT = 'accident',
  VIOLENCE = 'violence',
  DISASTER = 'disaster',
  OTHER = 'other',
}

export enum PriorityLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Incident {
  id: string;
  citizenId: string;
  title: string;
  description: string;
  emergencyType: EmergencyType;
  severity: number; // 1-10
  priority: PriorityLevel;
  status: IncidentStatus;
  location: Location;
  photos?: string[];
  batteryLevel?: number;
  networkStatus?: string;
  weatherCondition?: string;
  populationDensity?: number;
  assignedResponderId?: string;
  createdAt: string;
  updatedAt: string;
  eta?: number; // seconds
  responderLocation?: Location;
}

export interface SOSRequest {
  emergencyType: EmergencyType;
  description: string;
  location: Location;
  severity: number;
  photo?: File;
  batteryLevel?: number;
  networkStatus?: string;
}

export interface IncidentAnalytics {
  totalIncidents: number;
  pendingIncidents: number;
  activeIncidents: number;
  resolvedIncidents: number;
  averageResponseTime: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}
