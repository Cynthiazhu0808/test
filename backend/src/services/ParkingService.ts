import pool from '../db/connection';
import { Vehicle, ParkingSession } from '../types';
import { PaymentService } from './PaymentService';
import { AvailabilityService } from './AvailabilityService';

export class ParkingService {
  /**
   * Check-in a vehicle to parking lot
   */
  static async checkIn(
    plateNumber: string,
    parkingLotId: number
  ): Promise<ParkingSession> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Check if vehicle already parked
      const existingSession = await client.query(
        "SELECT * FROM parking_sessions WHERE vehicle_id IN (SELECT id FROM vehicles WHERE plate_number = $1) AND status = 'active'",
        [plateNumber]
      );

      if (existingSession.rows.length > 0) {
        throw new Error(`Vehicle ${plateNumber} is already parked`);
      }

      // Check availability
      const available = await AvailabilityService.getAvailableSpaces(
        parkingLotId
      );
      if (available <= 0) {
        throw new Error('No available parking spaces');
      }

      // Get or create vehicle
      let vehicleResult = await client.query(
        'SELECT * FROM vehicles WHERE plate_number = $1',
        [plateNumber]
      );

      let vehicleId: number;
      if (vehicleResult.rows.length === 0) {
        const newVehicle = await client.query(
          'INSERT INTO vehicles (plate_number) VALUES ($1) RETURNING *',
          [plateNumber]
        );
        vehicleId = newVehicle.rows[0].id;
      } else {
        vehicleId = vehicleResult.rows[0].id;
      }

      // Create parking session
      const entryTime = new Date();
      const sessionResult = await client.query(
        `INSERT INTO parking_sessions 
         (vehicle_id, parking_lot_id, entry_time, status) 
         VALUES ($1, $2, $3, 'active') 
         RETURNING *`,
        [vehicleId, parkingLotId, entryTime]
      );

      await client.query('COMMIT');

      return sessionResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error during check-in:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Check-out a vehicle from parking lot
   */
  static async checkOut(plateNumber: string): Promise<ParkingSession> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Get active session for vehicle
      const sessionResult = await client.query(
        `SELECT ps.* FROM parking_sessions ps
         JOIN vehicles v ON ps.vehicle_id = v.id
         WHERE v.plate_number = $1 AND ps.status = 'active'`,
        [plateNumber]
      );

      if (sessionResult.rows.length === 0) {
        throw new Error(`No active parking session for vehicle ${plateNumber}`);
      }

      const session = sessionResult.rows[0];
      const exitTime = new Date();
      const durationMs = exitTime.getTime() - new Date(session.entry_time).getTime();
      const durationMinutes = Math.round(durationMs / (1000 * 60));

      // Calculate fee
      const feeResult = PaymentService.calculateFee(
        new Date(session.entry_time),
        exitTime
      );

      // Update session
      const updatedSession = await client.query(
        `UPDATE parking_sessions 
         SET exit_time = $1, duration_minutes = $2, remaining_fee = $3, status = 'completed'
         WHERE id = $4
         RETURNING *`,
        [exitTime, durationMinutes, feeResult.remainingFee, session.id]
      );

      await client.query('COMMIT');

      return updatedSession.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error during check-out:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get active parking session for a vehicle
   */
  static async getSessionByPlate(plateNumber: string): Promise<ParkingSession> {
    try {
      const result = await pool.query(
        `SELECT ps.* FROM parking_sessions ps
         JOIN vehicles v ON ps.vehicle_id = v.id
         WHERE v.plate_number = $1 AND ps.status = 'active'`,
        [plateNumber]
      );

      if (result.rows.length === 0) {
        throw new Error(`No active parking session for vehicle ${plateNumber}`);
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error getting session by plate:', error);
      throw error;
    }
  }

  /**
   * Get all active sessions for a parking lot
   */
  static async getActiveSessions(parkingLotId: number): Promise<ParkingSession[]> {
    try {
      const result = await pool.query(
        `SELECT ps.*, v.plate_number FROM parking_sessions ps
         JOIN vehicles v ON ps.vehicle_id = v.id
         WHERE ps.parking_lot_id = $1 AND ps.status = 'active'
         ORDER BY ps.entry_time DESC`,
        [parkingLotId]
      );

      return result.rows;
    } catch (error) {
      console.error('Error getting active sessions:', error);
      throw error;
    }
  }

  /**
   * Record payment for a parking session
   */
  static async recordPayment(
    sessionId: number,
    amount: number,
    method: string = 'cash'
  ): Promise<void> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Get session
      const sessionResult = await client.query(
        'SELECT * FROM parking_sessions WHERE id = $1',
        [sessionId]
      );

      if (sessionResult.rows.length === 0) {
        throw new Error(`Parking session ${sessionId} not found`);
      }

      const session = sessionResult.rows[0];

      // Record payment
      await client.query(
        `INSERT INTO payment_records (parking_session_id, amount, payment_method)
         VALUES ($1, $2, $3)`,
        [sessionId, amount, method]
      );

      // Update session
      const newPaidAmount = (session.amount_paid || 0) + amount;
      const newRemainingFee = Math.max(0, session.remaining_fee - amount);

      await client.query(
        `UPDATE parking_sessions 
         SET amount_paid = $1, remaining_fee = $2
         WHERE id = $3`,
        [newPaidAmount, newRemainingFee, sessionId]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Error recording payment:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get current fee for active session
   */
  static async getCurrentFee(plateNumber: string): Promise<{
    totalFee: number;
    paidAmount: number;
    remainingFee: number;
    elapsedHours: number;
  }> {
    try {
      const session = await this.getSessionByPlate(plateNumber);
      const now = new Date();
      const entryTime = new Date(session.entry_time);

      const durationMs = now.getTime() - entryTime.getTime();
      const elapsedHours = durationMs / (1000 * 60 * 60);

      const feeResult = PaymentService.calculateFee(entryTime, now);

      return {
        totalFee: feeResult.totalFee,
        paidAmount: session.amount_paid || 0,
        remainingFee: feeResult.remainingFee - (session.amount_paid || 0),
        elapsedHours,
      };
    } catch (error) {
      console.error('Error calculating current fee:', error);
      throw error;
    }
  }
}
