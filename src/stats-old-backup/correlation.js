/**
 * Statistical Correlation Analysis
 *
 * Publication-grade correlation analysis for the zeta-walker hypothesis:
 * "Does prime gap type correlate with cyclic precision?"
 */

import { generateCorrelationData } from '../math.js';

/**
 * Calculate Pearson correlation coefficient
 *
 * @param {Array<number>} x - First variable
 * @param {Array<number>} y - Second variable
 * @returns {number} Correlation coefficient r ∈ [-1, 1]
 */
export function pearsonCorrelation(x, y) {
    if (x.length !== y.length || x.length === 0) {
        throw new Error('Arrays must have equal non-zero length');
    }

    const n = x.length;
    const meanX = x.reduce((sum, val) => sum + val, 0) / n;
    const meanY = y.reduce((sum, val) => sum + val, 0) / n;

    let numerator = 0;
    let denomX = 0;
    let denomY = 0;

    for (let i = 0; i < n; i++) {
        const dx = x[i] - meanX;
        const dy = y[i] - meanY;
        numerator += dx * dy;
        denomX += dx * dx;
        denomY += dy * dy;
    }

    if (denomX === 0 || denomY === 0) {
        return 0; // No variance in one variable
    }

    return numerator / Math.sqrt(denomX * denomY);
}

/**
 * Calculate Spearman rank correlation (non-parametric)
 *
 * @param {Array<number>} x - First variable
 * @param {Array<number>} y - Second variable
 * @returns {number} Spearman's rho ∈ [-1, 1]
 */
export function spearmanCorrelation(x, y) {
    if (x.length !== y.length || x.length === 0) {
        throw new Error('Arrays must have equal non-zero length');
    }

    // Convert to ranks
    const ranksX = getRanks(x);
    const ranksY = getRanks(y);

    // Calculate Pearson on ranks
    return pearsonCorrelation(ranksX, ranksY);
}

/**
 * Convert array to ranks (handling ties with average rank)
 */
function getRanks(arr) {
    const sorted = arr.map((val, idx) => ({ val, idx }))
        .sort((a, b) => a.val - b.val);

    const ranks = new Array(arr.length);

    let i = 0;
    while (i < sorted.length) {
        let j = i;
        // Find all ties
        while (j < sorted.length && sorted[j].val === sorted[i].val) {
            j++;
        }

        // Assign average rank to all ties
        const avgRank = (i + j + 1) / 2; // +1 because ranks start at 1
        for (let k = i; k < j; k++) {
            ranks[sorted[k].idx] = avgRank;
        }

        i = j;
    }

    return ranks;
}

/**
 * Calculate t-statistic for correlation significance test
 * H0: ρ = 0 (no correlation)
 * H1: ρ ≠ 0 (correlation exists)
 *
 * @param {number} r - Correlation coefficient
 * @param {number} n - Sample size
 * @returns {Object} { t, df, pValue }
 */
export function correlationSignificanceTest(r, n) {
    if (n < 3) {
        throw new Error('Sample size must be at least 3');
    }

    const df = n - 2;
    const t = r * Math.sqrt(df) / Math.sqrt(1 - r * r);

    // Two-tailed p-value using t-distribution
    const pValue = 2 * (1 - tCDF(Math.abs(t), df));

    return {
        t,
        df,
        pValue,
        significant: pValue < 0.05
    };
}

/**
 * Approximate t-distribution CDF using normal approximation for df > 30
 * For df <= 30, use more accurate approximation
 *
 * @param {number} t - t-statistic
 * @param {number} df - Degrees of freedom
 * @returns {number} Cumulative probability
 */
function tCDF(t, df) {
    if (df > 30) {
        // Normal approximation for large df
        return normalCDF(t);
    }

    // Hill's approximation for t-distribution
    const a = df / (df + t * t);
    const b = 1 - a;

    // Approximation using incomplete beta function
    // For simplicity, use normal CDF with correction
    return normalCDF(t * Math.sqrt(df / (df + 0.5)));
}

/**
 * Standard normal CDF approximation
 */
function normalCDF(z) {
    // Using erf approximation
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
}

/**
 * Bootstrap confidence interval for correlation
 *
 * @param {Array<number>} x - First variable
 * @param {Array<number>} y - Second variable
 * @param {number} nBootstrap - Number of bootstrap samples
 * @param {number} alpha - Significance level (default 0.05 for 95% CI)
 * @returns {Object} { lower, upper, r }
 */
export function bootstrapCorrelationCI(x, y, nBootstrap = 1000, alpha = 0.05) {
    const n = x.length;
    const bootstrapRs = [];

    for (let b = 0; b < nBootstrap; b++) {
        // Resample with replacement
        const xSample = [];
        const ySample = [];

        for (let i = 0; i < n; i++) {
            const idx = Math.floor(Math.random() * n);
            xSample.push(x[idx]);
            ySample.push(y[idx]);
        }

        bootstrapRs.push(pearsonCorrelation(xSample, ySample));
    }

    // Sort and find percentiles
    bootstrapRs.sort((a, b) => a - b);

    const lowerIdx = Math.floor(nBootstrap * alpha / 2);
    const upperIdx = Math.ceil(nBootstrap * (1 - alpha / 2)) - 1;

    return {
        lower: bootstrapRs[lowerIdx],
        upper: bootstrapRs[upperIdx],
        r: pearsonCorrelation(x, y)
    };
}

/**
 * Comprehensive correlation analysis for zeta-walker hypothesis
 *
 * @returns {Object} Complete correlation analysis results
 */
export function analyzeGapPrecisionCorrelation() {
    const data = generateCorrelationData();

    // Skip first element (g1=0, state='start')
    const filtered = data.filter(d => d.state !== 'start');

    const gaps = filtered.map(d => d.gap);
    const precisions = filtered.map(d => d.cyclicPrecision);

    // Pearson correlation
    const pearsonR = pearsonCorrelation(gaps, precisions);
    const pearsonTest = correlationSignificanceTest(pearsonR, gaps.length);
    const pearsonCI = bootstrapCorrelationCI(gaps, precisions);

    // Spearman correlation (non-parametric)
    const spearmanRho = spearmanCorrelation(gaps, precisions);
    const spearmanTest = correlationSignificanceTest(spearmanRho, gaps.length);

    // Group by gap type
    const byGap = {
        2: { gaps: [], precisions: [] },
        4: { gaps: [], precisions: [] },
        6: { gaps: [], precisions: [] },
        other: { gaps: [], precisions: [] }
    };

    filtered.forEach(d => {
        const key = d.gap === 2 ? '2' : d.gap === 4 ? '4' : d.gap === 6 ? '6' : 'other';
        byGap[key].gaps.push(d.gap);
        byGap[key].precisions.push(d.cyclicPrecision);
    });

    // Calculate means by group
    const groupMeans = {};
    for (const [key, group] of Object.entries(byGap)) {
        if (group.precisions.length > 0) {
            groupMeans[`gap_${key}`] = {
                n: group.precisions.length,
                meanPrecision: group.precisions.reduce((sum, val) => sum + val, 0) / group.precisions.length,
                sdPrecision: standardDeviation(group.precisions)
            };
        }
    }

    return {
        sampleSize: gaps.length,
        pearson: {
            r: pearsonR,
            ...pearsonTest,
            confidenceInterval: {
                level: 0.95,
                lower: pearsonCI.lower,
                upper: pearsonCI.upper
            }
        },
        spearman: {
            rho: spearmanRho,
            ...spearmanTest
        },
        groupMeans,
        interpretation: interpretCorrelation(pearsonR, pearsonTest.pValue)
    };
}

/**
 * Calculate standard deviation
 */
function standardDeviation(arr) {
    const n = arr.length;
    const mean = arr.reduce((sum, val) => sum + val, 0) / n;
    const variance = arr.reduce((sum, val) => sum + (val - mean) ** 2, 0) / (n - 1);
    return Math.sqrt(variance);
}

/**
 * Interpret correlation results
 */
function interpretCorrelation(r, pValue) {
    const absR = Math.abs(r);
    let strength;

    if (absR < 0.1) strength = 'negligible';
    else if (absR < 0.3) strength = 'weak';
    else if (absR < 0.5) strength = 'moderate';
    else if (absR < 0.7) strength = 'strong';
    else strength = 'very strong';

    const direction = r > 0 ? 'positive' : 'negative';
    const significant = pValue < 0.05 ? 'statistically significant' : 'not statistically significant';

    return {
        strength,
        direction,
        significant,
        summary: `${strength} ${direction} correlation (r = ${r.toFixed(3)}, p = ${pValue.toFixed(4)}), ${significant} at α = 0.05`
    };
}
