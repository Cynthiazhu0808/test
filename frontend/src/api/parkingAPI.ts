import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ParkingSession {
  id: number;
  vehicle_id: number;
  parking_lot_id: number;
  plate_number: string;
  entry_time: string;
  exit_time?: string;
  duration_minutes?: number;
  amount_paid: number;
  remaining_fee: number;
  status: string;
  created_at: string;
  elapsed_hours: number;
  current_fee: {
    totalFee: number;
    paidAmount: number;
    remainingFee: number;
  };
}

export interface Availability {
  capacity: number;
  occupied: number;
  available: number;
  occupancyRate: number;
}

export interface StatusResponse {
  plate_number: string;
  session_id: number;
  entry_time: string;
  elapsed_minutes: number;
  elapsed_hours: string;
  total_fee: number;
  amount_paid: number;
  remaining_fee: number;
  rate_breakdown: {
    tier1Hours: number;
    tier1Rate: number;
    tier1Total: number;
    tier2Hours: number;
    tier2Rate: number;
    tier2Total: number;
    total: number;
  };
}

export const parkingAPI = {
  // Check-in a vehicle
  checkIn: async (plateNumber: string) => {
    const response = await apiClient.post('/parking/check-in', {
      plate_number: plateNumber,
    });
    return response.data;
  },

  // Check-out a vehicle
  checkOut: async (plateNumber: string) => {
    const response = await apiClient.post('/parking/check-out', {
      plate_number: plateNumber,
    });
    return response.data;
  },

  // Get status for a vehicle
  getStatus: async (plateNumber: string): Promise<StatusResponse> => {
    const response = await apiClient.get(`/parking/status/${plateNumber}`);
    return response.data;
  },

  // Get parking lot availability
  getAvailability: async (): Promise<Availability> => {
    const response = await apiClient.get('/parking/availability');
    return response.data;
  },

  // Get all active sessions
  getSessions: async (): Promise<ParkingSession[]> => {
    const response = await apiClient.get('/parking/sessions');
    return response.data;
  },

  // Record a payment
  recordPayment: async (
    sessionId: number,
    amount: number,
    paymentMethod: string = 'cash'
  ) => {
    const response = await apiClient.post('/parking/payment', {
      session_id: sessionId,
      amount,
      payment_method: paymentMethod,
    });
    return response.data;
  },
};
