/**
 * Test Suite for Mathematical Functions
 *
 * Tests verify correctness against known values from:
 * - OEIS A002371 (decimal period of 1/n)
 * - OEIS A001913 (full reptend primes)
 * - OEIS A001223 (prime gaps)
 */

import { describe, it, expect } from 'vitest';
import {
    primes,
    getCyclicPrecision,
    getDecimalPeriod,
    isFullReptendPrime,
    classifyGap,
    generatePrimeData,
    calculateGapStatistics,
    analyzeFullReptendPrimes,
    generateCorrelationData
} from '../src/math.js';

describe('Prime Number Array', () => {
    it('should contain 200 primes', () => {
        expect(primes.length).toBe(200);
    });

    it('should start with 2 and end with 1223', () => {
        expect(primes[0]).toBe(2);
        expect(primes[199]).toBe(1223);
    });

    it('should contain known primes', () => {
        expect(primes).toContain(7);
        expect(primes).toContain(17);
        expect(primes).toContain(23);
        expect(primes).toContain(97);
    });
});

describe('getDecimalPeriod', () => {
    // Test against OEIS A002371
    // Period of decimal expansion of 1/n

    it('should return 0 for n <= 2', () => {
        expect(getDecimalPeriod(1)).toBe(0);
        expect(getDecimalPeriod(2)).toBe(0);
    });

    it('should return 0 for even numbers', () => {
        expect(getDecimalPeriod(4)).toBe(0);
        expect(getDecimalPeriod(10)).toBe(0);
        expect(getDecimalPeriod(100)).toBe(0);
    });

    it('should return 0 for multiples of 5', () => {
        expect(getDecimalPeriod(5)).toBe(0);
        expect(getDecimalPeriod(25)).toBe(0);
    });

    it('should calculate correct periods for small primes', () => {
        // OEIS A002371: 1, 0, 1, 0, 1, 6, 1, 0, 1, 2, 1, 6, 1, 6, 1, 16, ...
        expect(getDecimalPeriod(3)).toBe(1);  // 1/3 = 0.333...
        expect(getDecimalPeriod(7)).toBe(6);  // 1/7 = 0.142857...
        expect(getDecimalPeriod(11)).toBe(2); // 1/11 = 0.09090...
        expect(getDecimalPeriod(13)).toBe(6); // 1/13 = 0.076923...
        expect(getDecimalPeriod(17)).toBe(16); // Full reptend
        expect(getDecimalPeriod(19)).toBe(18); // Full reptend
        expect(getDecimalPeriod(23)).toBe(22); // Full reptend
    });

    it('should calculate correct periods for composite numbers', () => {
        expect(getDecimalPeriod(9)).toBe(1);  // 1/9 = 0.111...
        expect(getDecimalPeriod(27)).toBe(3); // 1/27 = 0.037037...
        expect(getDecimalPeriod(21)).toBe(6); // 1/21 = 0.047619...
    });

    it('should handle larger primes', () => {
        expect(getDecimalPeriod(29)).toBe(28); // Full reptend
        expect(getDecimalPeriod(31)).toBe(15); // Not full reptend
        expect(getDecimalPeriod(37)).toBe(3);
        expect(getDecimalPeriod(41)).toBe(5);
    });
});

describe('isFullReptendPrime', () => {
    // Test against OEIS A001913
    // Full reptend primes: 7, 17, 19, 23, 29, 47, 59, 61, 97, ...

    it('should return false for n <= 2', () => {
        expect(isFullReptendPrime(1)).toBe(false);
        expect(isFullReptendPrime(2)).toBe(false);
    });

    it('should correctly identify known full reptend primes', () => {
        const knownFullReptend = [7, 17, 19, 23, 29, 47, 59, 61, 97, 109, 113];
        knownFullReptend.forEach(p => {
            expect(isFullReptendPrime(p)).toBe(true);
        });
    });

    it('should correctly identify non-full-reptend primes', () => {
        const nonFullReptend = [3, 5, 11, 13, 31, 37, 41, 43, 53];
        nonFullReptend.forEach(p => {
            expect(isFullReptendPrime(p)).toBe(false);
        });
    });

    it('should find correct count in our prime list', () => {
        const fullReptendCount = primes.filter(p => isFullReptendPrime(p)).length;
        // There should be multiple full reptend primes in first 200 primes
        expect(fullReptendCount).toBeGreaterThan(20);
    });
});

describe('getCyclicPrecision', () => {
    it('should return 0 for valleys (non-repeating)', () => {
        expect(getCyclicPrecision(2)).toBe(0);
        expect(getCyclicPrecision(4)).toBe(0);
        expect(getCyclicPrecision(10)).toBe(0);
        expect(getCyclicPrecision(5)).toBe(0);
        expect(getCyclicPrecision(25)).toBe(0);
    });

    it('should return max value (50) for full reptend primes', () => {
        // Full reptend primes should have precision = 1.0, scaled to 50
        expect(getCyclicPrecision(7)).toBeCloseTo(50, 1);
        expect(getCyclicPrecision(17)).toBeCloseTo(50, 1);
        expect(getCyclicPrecision(19)).toBeCloseTo(50, 1);
        expect(getCyclicPrecision(23)).toBeCloseTo(50, 1);
    });

    it('should return intermediate values for non-full-reptend primes', () => {
        // These primes have period < p-1, so precision < 1.0
        const val3 = getCyclicPrecision(3);   // period 1, p-1 = 2, precision = 0.5, scaled = 25
        const val11 = getCyclicPrecision(11); // period 2, p-1 = 10, precision = 0.2, scaled = 10

        expect(val3).toBeCloseTo(25, 1);
        expect(val11).toBeCloseTo(10, 1);
    });

    it('should scale between 0 and 50', () => {
        // Test a range of numbers
        for (let n = 3; n < 100; n++) {
            const precision = getCyclicPrecision(n);
            expect(precision).toBeGreaterThanOrEqual(0);
            expect(precision).toBeLessThanOrEqual(50);
        }
    });
});

describe('classifyGap', () => {
    it('should classify gap=2 as core_law', () => {
        expect(classifyGap(2)).toBe('core_law');
    });

    it('should classify gap=4 as transition', () => {
        expect(classifyGap(4)).toBe('transition');
    });

    it('should classify gap=6 as chaotic', () => {
        expect(classifyGap(6)).toBe('chaotic');
    });

    it('should classify larger gaps as other', () => {
        expect(classifyGap(8)).toBe('other');
        expect(classifyGap(10)).toBe('other');
        expect(classifyGap(14)).toBe('other');
    });
});

describe('generatePrimeData', () => {
    it('should generate data for all primes', () => {
        const data = generatePrimeData();
        expect(data.length).toBe(200);
    });

    it('should mark first prime with g1=0 and state=start', () => {
        const data = generatePrimeData();
        expect(data[0]).toEqual({ p: 2, g1: 0, state: 'start' });
    });

    it('should calculate correct gaps', () => {
        const data = generatePrimeData();
        // Gap from 2 to 3
        expect(data[1].g1).toBe(1);
        // Gap from 3 to 5
        expect(data[2].g1).toBe(2);
        // Gap from 5 to 7
        expect(data[3].g1).toBe(2);
    });

    it('should classify states correctly', () => {
        const data = generatePrimeData();
        // 3-2=1 (other), 5-3=2 (core_law), 7-5=2 (core_law)
        expect(data[1].state).toBe('other'); // g1=1
        expect(data[2].state).toBe('core_law'); // g1=2
        expect(data[3].state).toBe('core_law'); // g1=2
    });

    it('should have all gaps as even numbers (except first gap)', () => {
        const data = generatePrimeData();
        // After first prime (2->3, gap=1), all gaps should be even
        for (let i = 2; i < data.length; i++) {
            expect(data[i].g1 % 2).toBe(0);
        }
    });
});

describe('calculateGapStatistics', () => {
    it('should return statistics object with correct structure', () => {
        const stats = calculateGapStatistics();
        expect(stats).toHaveProperty('gapCounts');
        expect(stats).toHaveProperty('averageGap');
        expect(stats).toHaveProperty('maxGap');
        expect(stats).toHaveProperty('minGap');
        expect(stats).toHaveProperty('totalPrimes');
    });

    it('should count total primes correctly', () => {
        const stats = calculateGapStatistics();
        expect(stats.totalPrimes).toBe(200);
    });

    it('should have gap counts that sum to 199', () => {
        const stats = calculateGapStatistics();
        const total = stats.gapCounts[2] + stats.gapCounts[4] +
                     stats.gapCounts[6] + stats.gapCounts.other;
        expect(total).toBe(199); // 200 primes, 199 gaps
    });

    it('should have min gap of 1 (2->3)', () => {
        const stats = calculateGapStatistics();
        expect(stats.minGap).toBe(1);
    });

    it('should have reasonable average gap', () => {
        const stats = calculateGapStatistics();
        // For first 200 primes, average gap should be around 5-7
        expect(stats.averageGap).toBeGreaterThan(4);
        expect(stats.averageGap).toBeLessThan(10);
    });
});

describe('analyzeFullReptendPrimes', () => {
    it('should analyze all primes', () => {
        const analysis = analyzeFullReptendPrimes();
        expect(analysis.length).toBe(200);
    });

    it('should have correct structure', () => {
        const analysis = analyzeFullReptendPrimes();
        expect(analysis[0]).toHaveProperty('p');
        expect(analysis[0]).toHaveProperty('period');
        expect(analysis[0]).toHaveProperty('isFullReptend');
    });

    it('should correctly identify 7 as full reptend', () => {
        const analysis = analyzeFullReptendPrimes();
        const seven = analysis.find(a => a.p === 7);
        expect(seven.period).toBe(6);
        expect(seven.isFullReptend).toBe(true);
    });

    it('should correctly identify 11 as NOT full reptend', () => {
        const analysis = analyzeFullReptendPrimes();
        const eleven = analysis.find(a => a.p === 11);
        expect(eleven.period).toBe(2);
        expect(eleven.isFullReptend).toBe(false);
    });
});

describe('generateCorrelationData', () => {
    it('should generate data for all primes', () => {
        const data = generateCorrelationData();
        expect(data.length).toBe(200);
    });

    it('should have complete structure for correlation analysis', () => {
        const data = generateCorrelationData();
        const sample = data[5]; // Arbitrary prime

        expect(sample).toHaveProperty('prime');
        expect(sample).toHaveProperty('gap');
        expect(sample).toHaveProperty('state');
        expect(sample).toHaveProperty('period');
        expect(sample).toHaveProperty('cyclicPrecision');
        expect(sample).toHaveProperty('isFullReptend');
    });

    it('should correlate full reptend with high cyclic precision', () => {
        const data = generateCorrelationData();
        const fullReptends = data.filter(d => d.isFullReptend);

        // All full reptend primes should have cyclic precision close to 50
        fullReptends.forEach(d => {
            expect(d.cyclicPrecision).toBeCloseTo(50, 1);
        });
    });

    it('should have valid ranges for all fields', () => {
        const data = generateCorrelationData();

        data.forEach(d => {
            expect(d.prime).toBeGreaterThan(0);
            expect(d.gap).toBeGreaterThanOrEqual(0);
            expect(d.period).toBeGreaterThanOrEqual(0);
            expect(d.cyclicPrecision).toBeGreaterThanOrEqual(0);
            expect(d.cyclicPrecision).toBeLessThanOrEqual(50);
            expect(['start', 'core_law', 'transition', 'chaotic', 'other']).toContain(d.state);
        });
    });
});

describe('Gap Pattern Distribution', () => {
    it('should have significant number of twin primes (gap=2)', () => {
        const data = generatePrimeData();
        const twinPrimeGaps = data.filter(d => d.g1 === 2).length;

        // Should have multiple twin prime pairs in first 200 primes
        expect(twinPrimeGaps).toBeGreaterThan(20);
    });

    it('should verify known gap patterns', () => {
        const data = generatePrimeData();

        // Known twin primes in our list
        const twin1 = data.find(d => d.p === 5); // 5-3=2
        const twin2 = data.find(d => d.p === 7); // 7-5=2

        expect(twin1.g1).toBe(2);
        expect(twin1.state).toBe('core_law');
        expect(twin2.g1).toBe(2);
        expect(twin2.state).toBe('core_law');
    });
});

describe('Research Hypothesis Tests', () => {
    it('should provide data for testing gap-precision correlation', () => {
        const data = generateCorrelationData();

        // Group by gap state
        const byState = {
            core_law: data.filter(d => d.state === 'core_law'),
            transition: data.filter(d => d.state === 'transition'),
            chaotic: data.filter(d => d.state === 'chaotic'),
            other: data.filter(d => d.state === 'other')
        };

        // All states should have multiple samples
        expect(byState.core_law.length).toBeGreaterThan(10);
        expect(byState.transition.length).toBeGreaterThan(5);
        expect(byState.chaotic.length).toBeGreaterThan(5);
    });

    it('should allow calculation of average precision by gap type', () => {
        const data = generateCorrelationData().slice(1); // Skip first (g1=0)

        const avgByGap = {
            2: 0,
            4: 0,
            6: 0,
            other: 0
        };
        const countByGap = { 2: 0, 4: 0, 6: 0, other: 0 };

        data.forEach(d => {
            if (d.gap === 2) {
                avgByGap[2] += d.cyclicPrecision;
                countByGap[2]++;
            } else if (d.gap === 4) {
                avgByGap[4] += d.cyclicPrecision;
                countByGap[4]++;
            } else if (d.gap === 6) {
                avgByGap[6] += d.cyclicPrecision;
                countByGap[6]++;
            } else {
                avgByGap.other += d.cyclicPrecision;
                countByGap.other++;
            }
        });

        // Calculate averages
        Object.keys(avgByGap).forEach(key => {
            if (countByGap[key] > 0) {
                avgByGap[key] /= countByGap[key];
            }
        });

        // All averages should be in valid range
        Object.values(avgByGap).forEach(avg => {
            expect(avg).toBeGreaterThanOrEqual(0);
            expect(avg).toBeLessThanOrEqual(50);
        });

        // This is where the research hypothesis would be tested
        // Are these averages significantly different?
        // Statistical tests would go here in future work
    });
});
