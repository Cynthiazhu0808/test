export interface Vehicle {
  id: number;
  plate_number: string;
  created_at: Date;
}

export interface ParkingLot {
  id: number;
  name: string;
  capacity: number;
  created_at: Date;
}

export interface ParkingSession {
  id: number;
  vehicle_id: number;
  parking_lot_id: number;
  plate_number?: string;
  entry_time: Date;
  exit_time: Date | null;
  duration_minutes: number | null;
  amount_paid: number;
  remaining_fee: number;
  status: 'active' | 'completed';
  created_at: Date;
}

export interface PaymentRecord {
  id: number;
  parking_session_id: number;
  amount: number;
  payment_method: string;
  created_at: Date;
}

export interface FeeCalculationResult {
  totalFee: number;
  paidAmount: number;
  remainingFee: number;
}
