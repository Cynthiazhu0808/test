import { FeeCalculationResult } from '../types';

export class PaymentService {
  /**
   * Calculate tiered parking fees
   * First 2 hours: $10/hour
   * After 2 hours: $5/hour
   * Rounds up partial hours
   */
  static calculateFee(entryTime: Date, exitTime: Date): FeeCalculationResult {
    const durationMs = exitTime.getTime() - entryTime.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);
    const durationMinutes = durationMs / (1000 * 60);

    // Round up to nearest hour
    const hoursRounded = Math.ceil(durationHours);

    let totalFee = 0;

    if (hoursRounded <= 2) {
      // First 2 hours: $10/hour
      totalFee = hoursRounded * 10;
    } else {
      // First 2 hours: $20 (2 * $10)
      // Remaining hours: $5/hour
      const remainingHours = hoursRounded - 2;
      totalFee = 20 + remainingHours * 5;
    }

    return {
      totalFee,
      paidAmount: 0,
      remainingFee: totalFee,
    };
  }

  /**
   * Calculate remaining fee after a payment
   */
  static calculateRemainingFee(
    totalFee: number,
    paidAmount: number
  ): number {
    const remaining = totalFee - paidAmount;
    return Math.max(0, remaining);
  }

  /**
   * Get tiered rate breakdown for display
   */
  static getRateBreakdown(hoursParked: number): {
    tier1Hours: number;
    tier1Rate: number;
    tier1Total: number;
    tier2Hours: number;
    tier2Rate: number;
    tier2Total: number;
    total: number;
  } {
    const hoursRounded = Math.ceil(hoursParked);

    if (hoursRounded <= 2) {
      return {
        tier1Hours: hoursRounded,
        tier1Rate: 10,
        tier1Total: hoursRounded * 10,
        tier2Hours: 0,
        tier2Rate: 5,
        tier2Total: 0,
        total: hoursRounded * 10,
      };
    } else {
      const tier2Hours = hoursRounded - 2;
      return {
        tier1Hours: 2,
        tier1Rate: 10,
        tier1Total: 20,
        tier2Hours,
        tier2Rate: 5,
        tier2Total: tier2Hours * 5,
        total: 20 + tier2Hours * 5,
      };
    }
  }
}
