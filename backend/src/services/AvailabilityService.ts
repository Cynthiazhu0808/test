import pool from '../db/connection';

export class AvailabilityService {
  /**
   * Get available spaces count for a parking lot
   */
  static async getAvailableSpaces(parkingLotId: number): Promise<number> {
    try {
      const lotResult = await pool.query(
        'SELECT capacity FROM parking_lots WHERE id = $1',
        [parkingLotId]
      );

      if (lotResult.rows.length === 0) {
        throw new Error(`Parking lot ${parkingLotId} not found`);
      }

      const capacity = lotResult.rows[0].capacity;

      // Count active sessions
      const sessionsResult = await pool.query(
        "SELECT COUNT(*) as occupied FROM parking_sessions WHERE parking_lot_id = $1 AND status = 'active'",
        [parkingLotId]
      );

      const occupied = parseInt(sessionsResult.rows[0].occupied);
      const available = capacity - occupied;

      return Math.max(0, available);
    } catch (error) {
      console.error('Error getting available spaces:', error);
      throw error;
    }
  }

  /**
   * Get total occupied spaces for a parking lot
   */
  static async getOccupiedSpaces(parkingLotId: number): Promise<number> {
    try {
      const result = await pool.query(
        "SELECT COUNT(*) as occupied FROM parking_sessions WHERE parking_lot_id = $1 AND status = 'active'",
        [parkingLotId]
      );

      return parseInt(result.rows[0].occupied);
    } catch (error) {
      console.error('Error getting occupied spaces:', error);
      throw error;
    }
  }

  /**
   * Get capacity of a parking lot
   */
  static async getCapacity(parkingLotId: number): Promise<number> {
    try {
      const result = await pool.query(
        'SELECT capacity FROM parking_lots WHERE id = $1',
        [parkingLotId]
      );

      if (result.rows.length === 0) {
        throw new Error(`Parking lot ${parkingLotId} not found`);
      }

      return result.rows[0].capacity;
    } catch (error) {
      console.error('Error getting capacity:', error);
      throw error;
    }
  }

  /**
   * Get availability details including capacity, occupied, and available
   */
  static async getAvailabilityDetails(parkingLotId: number): Promise<{
    capacity: number;
    occupied: number;
    available: number;
    occupancyRate: number;
  }> {
    try {
      const capacity = await this.getCapacity(parkingLotId);
      const occupied = await this.getOccupiedSpaces(parkingLotId);
      const available = capacity - occupied;
      const occupancyRate = (occupied / capacity) * 100;

      return {
        capacity,
        occupied,
        available,
        occupancyRate,
      };
    } catch (error) {
      console.error('Error getting availability details:', error);
      throw error;
    }
  }
}
