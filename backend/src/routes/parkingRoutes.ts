import express, { Request, Response } from 'express';
import { ParkingService } from '../services/ParkingService';
import { AvailabilityService } from '../services/AvailabilityService';
import { PaymentService } from '../services/PaymentService';

const router = express.Router();

// Default parking lot ID (for MVP, assuming single lot with ID 1)
const DEFAULT_LOT_ID = 1;

/**
 * POST /api/parking/check-in
 * Check in a vehicle
 */
router.post('/check-in', async (req: Request, res: Response) => {
  try {
    const { plate_number } = req.body;

    if (!plate_number) {
      return res.status(400).json({ error: 'plate_number is required' });
    }

    const session = await ParkingService.checkIn(plate_number, DEFAULT_LOT_ID);

    res.status(201).json({
      message: 'Vehicle checked in successfully',
      session,
    });
  } catch (error: any) {
    console.error('Check-in error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/parking/check-out
 * Check out a vehicle
 */
router.post('/check-out', async (req: Request, res: Response) => {
  try {
    const { plate_number } = req.body;

    if (!plate_number) {
      return res.status(400).json({ error: 'plate_number is required' });
    }

    const session = await ParkingService.checkOut(plate_number);

    res.status(200).json({
      message: 'Vehicle checked out successfully',
      session,
    });
  } catch (error: any) {
    console.error('Check-out error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/parking/status/:plate
 * Get parking status for a vehicle
 */
router.get('/status/:plate', async (req: Request, res: Response) => {
  try {
    const { plate } = req.params;

    const session = await ParkingService.getSessionByPlate(plate);
    const currentFee = await ParkingService.getCurrentFee(plate);

    const entryTime = new Date(session.entry_time);
    const elapsedMinutes = Math.round(
      (new Date().getTime() - entryTime.getTime()) / (1000 * 60)
    );

    res.status(200).json({
      plate_number: plate,
      session_id: session.id,
      entry_time: session.entry_time,
      elapsed_minutes: elapsedMinutes,
      elapsed_hours: currentFee.elapsedHours.toFixed(2),
      total_fee: currentFee.totalFee,
      amount_paid: currentFee.paidAmount,
      remaining_fee: currentFee.remainingFee,
      rate_breakdown: PaymentService.getRateBreakdown(currentFee.elapsedHours),
    });
  } catch (error: any) {
    console.error('Status error:', error);
    res.status(404).json({ error: error.message });
  }
});

/**
 * GET /api/parking/availability
 * Get parking lot availability
 */
router.get('/availability', async (req: Request, res: Response) => {
  try {
    const availability = await AvailabilityService.getAvailabilityDetails(
      DEFAULT_LOT_ID
    );

    res.status(200).json(availability);
  } catch (error: any) {
    console.error('Availability error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/parking/sessions
 * Get all active parking sessions
 */
router.get('/sessions', async (req: Request, res: Response) => {
  try {
    const sessions = await ParkingService.getActiveSessions(DEFAULT_LOT_ID);

    // Enrich with current fee info
    const enrichedSessions = await Promise.all(
      sessions.map(async (session) => {
        try {
          const currentFee = await ParkingService.getCurrentFee(
            session.plate_number!
          );
          const elapsedHours = Math.round(
            (new Date().getTime() -
              new Date(session.entry_time).getTime()) /
              (1000 * 60 * 60) *
              100
          ) / 100;

          return {
            ...session,
            elapsed_hours: elapsedHours,
            current_fee: currentFee,
          };
        } catch {
          return session;
        }
      })
    );

    res.status(200).json(enrichedSessions);
  } catch (error: any) {
    console.error('Sessions error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/parking/payment
 * Record a payment for a parking session
 */
router.post('/payment', async (req: Request, res: Response) => {
  try {
    const { session_id, amount, payment_method } = req.body;

    if (!session_id || !amount) {
      return res
        .status(400)
        .json({ error: 'session_id and amount are required' });
    }

    if (amount <= 0) {
      return res.status(400).json({ error: 'amount must be greater than 0' });
    }

    await ParkingService.recordPayment(
      session_id,
      amount,
      payment_method || 'cash'
    );

    res.status(200).json({
      message: 'Payment recorded successfully',
    });
  } catch (error: any) {
    console.error('Payment error:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;
