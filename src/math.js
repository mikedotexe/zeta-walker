/**
 * Mathematical Functions for zeta-walker
 *
 * Core number theory functions for exploring correlations between
 * prime gap patterns and cyclic precision (multiplicative order).
 */

/**
 * Pre-computed array of the first 200 prime numbers.
 * Range: 2 to 1223
 */
export const primes = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
    73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151,
    157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233,
    239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317,
    331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419,
    421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503,
    509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607,
    613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701,
    709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811,
    821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911,
    919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997, 1009, 1013, 1019,
    1021, 1031, 1033, 1039, 1049, 1051, 1061, 1063, 1069, 1087, 1091, 1093, 1097,
    1103, 1109, 1117, 1123, 1129, 1151, 1153, 1163, 1171, 1181, 1187, 1193, 1201,
    1213, 1217, 1223
];

/**
 * Calculates the multiplicative order of 10 modulo n (Cyclic Precision).
 *
 * This determines the period length of the decimal expansion of 1/n.
 * For full reptend primes, this value equals n-1.
 *
 * Mathematical Definition:
 *   Returns the smallest k where 10^k ≡ 1 (mod n)
 *
 * @param {number} n - The integer to calculate cyclic precision for
 * @returns {number} Scaled cyclic precision value (0-50 range for visualization)
 *
 * @example
 * getCyclicPrecision(7)  // Returns ~42.86 (period 6, normalized: 6/6 = 1.0, scaled: 50)
 * getCyclicPrecision(17) // Returns ~50.0 (period 16, normalized: 16/16 = 1.0, scaled: 50)
 * getCyclicPrecision(10) // Returns 0 (divisible by 2, non-repeating)
 */
export function getCyclicPrecision(n) {
    // Special cases: "Valleys" in the landscape
    if (n <= 2 || n % 2 === 0 || n % 5 === 0) {
        return 0; // Non-repeating in base 10
    }

    // Calculate the multiplicative order of 10 mod n
    let k = 1;
    let remainder = 10 % n;

    // Find the smallest k such that 10^k ≡ 1 (mod n)
    while (remainder !== 1 && k < n) {
        remainder = (remainder * 10) % n;
        k++;
    }

    // Normalize by (n-1) to measure "perfection"
    // Full reptend primes have k = n-1, giving precision = 1.0
    const precision = k / (n - 1);

    // Scale for visualization (0-50 range)
    return precision * 50;
}

/**
 * Calculates the raw period of the decimal expansion of 1/n.
 * This is the multiplicative order without normalization.
 *
 * @param {number} n - The integer to calculate period for
 * @returns {number} The period length (matches OEIS A002371)
 *
 * @example
 * getDecimalPeriod(7)  // Returns 6
 * getDecimalPeriod(17) // Returns 16
 * getDecimalPeriod(10) // Returns 0
 */
export function getDecimalPeriod(n) {
    if (n <= 2 || n % 2 === 0 || n % 5 === 0) {
        return 0;
    }

    let k = 1;
    let remainder = 10 % n;

    while (remainder !== 1 && k < n) {
        remainder = (remainder * 10) % n;
        k++;
    }

    return k;
}

/**
 * Checks if a prime is a full reptend prime.
 * A prime p is full reptend if 10 is a primitive root modulo p,
 * meaning the decimal expansion of 1/p has maximal period (p-1).
 *
 * @param {number} p - The prime number to check
 * @returns {boolean} True if p is a full reptend prime
 *
 * @example
 * isFullReptendPrime(7)  // Returns true (period 6 = 7-1)
 * isFullReptendPrime(17) // Returns true (period 16 = 17-1)
 * isFullReptendPrime(11) // Returns false (period 2 ≠ 11-1)
 */
export function isFullReptendPrime(p) {
    if (p <= 2) return false;
    const period = getDecimalPeriod(p);
    return period === p - 1;
}

/**
 * Classifies the gap pattern between consecutive primes.
 *
 * Gap Classification:
 *   - g1 = 2: "Core Law" (twin primes, minimal gaps)
 *   - g1 = 4: "Transition" (medium gaps)
 *   - g1 = 6: "Chaotic" (larger gaps)
 *   - g1 > 6: "Other" (even larger gaps)
 *
 * @param {number} gap - The gap value (g1 = p_i - p_{i-1})
 * @returns {string} The state classification
 */
export function classifyGap(gap) {
    if (gap === 2) return 'core_law';
    if (gap === 4) return 'transition';
    if (gap === 6) return 'chaotic';
    return 'other';
}

/**
 * Generates prime data with gap analysis for the entire prime list.
 * Each entry includes the prime value, gap from previous prime, and state classification.
 *
 * @returns {Array<{p: number, g1: number, state: string}>} Array of prime data objects
 *
 * @example
 * const data = generatePrimeData();
 * // data[0] = { p: 2, g1: 0, state: 'start' }
 * // data[1] = { p: 3, g1: 1, state: 'other' }
 * // data[2] = { p: 5, g1: 2, state: 'core_law' }
 */
export function generatePrimeData() {
    return primes.map((p, i) => {
        if (i === 0) {
            return { p, g1: 0, state: 'start' };
        }

        const g1 = p - primes[i - 1];
        const state = classifyGap(g1);

        return { p, g1, state };
    });
}

/**
 * Calculates statistics for prime gaps across the entire list.
 *
 * @returns {Object} Statistics including gap distribution, averages, etc.
 */
export function calculateGapStatistics() {
    const primeData = generatePrimeData();
    const gaps = primeData.slice(1).map(d => d.g1); // Skip first (g1=0)

    const gapCounts = {
        2: gaps.filter(g => g === 2).length,
        4: gaps.filter(g => g === 4).length,
        6: gaps.filter(g => g === 6).length,
        other: gaps.filter(g => g !== 2 && g !== 4 && g !== 6).length
    };

    const averageGap = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;
    const maxGap = Math.max(...gaps);
    const minGap = Math.min(...gaps);

    return {
        gapCounts,
        averageGap,
        maxGap,
        minGap,
        totalPrimes: primes.length
    };
}

/**
 * Generates full reptend prime analysis for all primes in the list.
 *
 * @returns {Array<{p: number, period: number, isFullReptend: boolean}>}
 */
export function analyzeFullReptendPrimes() {
    return primes.map(p => ({
        p,
        period: getDecimalPeriod(p),
        isFullReptend: isFullReptendPrime(p)
    }));
}

/**
 * Exports data for correlation analysis between gaps and cyclic precision.
 * This is the core dataset for testing the research hypothesis.
 *
 * @returns {Array<{prime: number, gap: number, state: string, period: number, cyclicPrecision: number, isFullReptend: boolean}>}
 */
export function generateCorrelationData() {
    const primeData = generatePrimeData();

    return primeData.map(data => ({
        prime: data.p,
        gap: data.g1,
        state: data.state,
        period: getDecimalPeriod(data.p),
        cyclicPrecision: getCyclicPrecision(data.p),
        isFullReptend: isFullReptendPrime(data.p)
    }));
}
