import { PaymentService } from '../PaymentService';

describe('PaymentService', () => {
  describe('calculateFee', () => {
    it('should calculate $10 for 1 hour stay', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T11:00:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(10);
      expect(result.remainingFee).toBe(10);
    });

    it('should calculate $20 for 2 hour stay', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T12:00:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(20);
      expect(result.remainingFee).toBe(20);
    });

    it('should calculate $25 for 3 hour stay', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T13:00:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(25);
      expect(result.remainingFee).toBe(25);
    });

    it('should calculate $35 for 5 hour stay', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T15:00:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(35);
      expect(result.remainingFee).toBe(35);
    });

    it('should round up 30-minute stay to $10', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T10:30:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(10);
      expect(result.remainingFee).toBe(10);
    });

    it('should calculate $20 for 1 hour 30 minute stay (rounded up)', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T11:30:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(20);
      expect(result.remainingFee).toBe(20);
    });

    it('should calculate $25 for 2 hours 1 minute stay (rounded up)', () => {
      const entry = new Date('2026-06-10T10:00:00Z');
      const exit = new Date('2026-06-10T12:01:00Z');

      const result = PaymentService.calculateFee(entry, exit);

      expect(result.totalFee).toBe(25);
      expect(result.remainingFee).toBe(25);
    });
  });

  describe('calculateRemainingFee', () => {
    it('should calculate remaining fee after payment', () => {
      const remaining = PaymentService.calculateRemainingFee(25, 10);
      expect(remaining).toBe(15);
    });

    it('should not go below zero', () => {
      const remaining = PaymentService.calculateRemainingFee(10, 20);
      expect(remaining).toBe(0);
    });

    it('should be zero when fully paid', () => {
      const remaining = PaymentService.calculateRemainingFee(25, 25);
      expect(remaining).toBe(0);
    });
  });

  describe('getRateBreakdown', () => {
    it('should show tier 1 only for 1 hour', () => {
      const breakdown = PaymentService.getRateBreakdown(1);

      expect(breakdown.tier1Hours).toBe(1);
      expect(breakdown.tier1Rate).toBe(10);
      expect(breakdown.tier1Total).toBe(10);
      expect(breakdown.tier2Hours).toBe(0);
      expect(breakdown.tier2Total).toBe(0);
      expect(breakdown.total).toBe(10);
    });

    it('should show tier 1 only for 2 hours', () => {
      const breakdown = PaymentService.getRateBreakdown(2);

      expect(breakdown.tier1Hours).toBe(2);
      expect(breakdown.tier1Total).toBe(20);
      expect(breakdown.tier2Hours).toBe(0);
      expect(breakdown.total).toBe(20);
    });

    it('should show both tiers for 3 hours', () => {
      const breakdown = PaymentService.getRateBreakdown(3);

      expect(breakdown.tier1Hours).toBe(2);
      expect(breakdown.tier1Total).toBe(20);
      expect(breakdown.tier2Hours).toBe(1);
      expect(breakdown.tier2Rate).toBe(5);
      expect(breakdown.tier2Total).toBe(5);
      expect(breakdown.total).toBe(25);
    });

    it('should show both tiers for 5 hours', () => {
      const breakdown = PaymentService.getRateBreakdown(5);

      expect(breakdown.tier1Hours).toBe(2);
      expect(breakdown.tier1Total).toBe(20);
      expect(breakdown.tier2Hours).toBe(3);
      expect(breakdown.tier2Total).toBe(15);
      expect(breakdown.total).toBe(35);
    });
  });
});
