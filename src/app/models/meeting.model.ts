export interface User {
  id: number;
  name: string;
  ownership_ratio: number;
  role_id: number;
}

export interface Resolution {
  id: number;
  text: string;
  votes?: any[];
  results?: {
    yes: number;
    no: number;
    abstain: number;
  };
}

export interface AgendaItem {
  id: number;
  title: string;
  description: string;
  status: 'PENDING' | 'ACTIVE' | 'CLOSED'; // Ezt a logikát a frontend/backend közösen kezeli
  resolutions: Resolution[];
}