/**
 * Hypothesis Testing Module
 *
 * Publication-grade statistical tests for zeta-walker research hypothesis
 */

import { generateCorrelationData } from '../math.js';

/**
 * Chi-Square Test of Independence
 * Tests whether gap type and full reptend status are independent
 *
 * H0: Gap type and full reptend status are independent
 * H1: Gap type and full reptend status are dependent (associated)
 *
 * @returns {Object} Chi-square test results
 */
export function chiSquareTest() {
    const data = generateCorrelationData().filter(d => d.state !== 'start');

    // Create contingency table
    const table = {
        2: { fullReptend: 0, notFullReptend: 0 },
        4: { fullReptend: 0, notFullReptend: 0 },
        6: { fullReptend: 0, notFullReptend: 0 },
        other: { fullReptend: 0, notFullReptend: 0 }
    };

    data.forEach(d => {
        const key = d.gap === 2 ? '2' : d.gap === 4 ? '4' : d.gap === 6 ? '6' : 'other';
        if (d.isFullReptend) {
            table[key].fullReptend++;
        } else {
            table[key].notFullReptend++;
        }
    });

    // Calculate totals
    const rowTotals = {};
    const colTotals = { fullReptend: 0, notFullReptend: 0 };
    let grandTotal = 0;

    for (const [gap, counts] of Object.entries(table)) {
        rowTotals[gap] = counts.fullReptend + counts.notFullReptend;
        colTotals.fullReptend += counts.fullReptend;
        colTotals.notFullReptend += counts.notFullReptend;
        grandTotal += rowTotals[gap];
    }

    // Calculate chi-square statistic
    let chiSquare = 0;
    const expected = {};

    for (const [gap, counts] of Object.entries(table)) {
        expected[gap] = {};
        for (const [status, observed] of Object.entries(counts)) {
            const exp = (rowTotals[gap] * colTotals[status]) / grandTotal;
            expected[gap][status] = exp;

            if (exp > 0) {
                chiSquare += ((observed - exp) ** 2) / exp;
            }
        }
    }

    // Degrees of freedom: (rows - 1) * (cols - 1) = (4 - 1) * (2 - 1) = 3
    const df = 3;

    // Calculate p-value using chi-square distribution
    const pValue = 1 - chiSquareCDF(chiSquare, df);

    // Calculate Cramér's V (effect size)
    const cramersV = Math.sqrt(chiSquare / (grandTotal * Math.min(3, 1)));

    return {
        chiSquare,
        df,
        pValue,
        cramersV,
        significant: pValue < 0.05,
        contingencyTable: table,
        expectedFrequencies: expected,
        interpretation: interpretChiSquare(pValue, cramersV)
    };
}

/**
 * ANOVA (Analysis of Variance)
 * Tests whether mean cyclic precision differs across gap types
 *
 * H0: All gap types have equal mean cyclic precision
 * H1: At least one gap type has different mean cyclic precision
 *
 * @returns {Object} ANOVA results
 */
export function anovaTest() {
    const data = generateCorrelationData().filter(d => d.state !== 'start');

    // Group by gap type
    const groups = {
        2: [],
        4: [],
        6: [],
        other: []
    };

    data.forEach(d => {
        const key = d.gap === 2 ? '2' : d.gap === 4 ? '4' : d.gap === 6 ? '6' : 'other';
        groups[key].push(d.cyclicPrecision);
    });

    // Calculate group means
    const groupMeans = {};
    const groupSizes = {};
    let grandTotal = 0;
    let grandN = 0;

    for (const [key, values] of Object.entries(groups)) {
        if (values.length > 0) {
            groupMeans[key] = values.reduce((sum, val) => sum + val, 0) / values.length;
            groupSizes[key] = values.length;
            grandTotal += values.reduce((sum, val) => sum + val, 0);
            grandN += values.length;
        }
    }

    const grandMean = grandTotal / grandN;

    // Calculate Sum of Squares
    let ssWithin = 0;  // Within-group variance
    let ssBetween = 0; // Between-group variance

    for (const [key, values] of Object.entries(groups)) {
        if (values.length > 0) {
            // Between-group SS
            ssBetween += values.length * ((groupMeans[key] - grandMean) ** 2);

            // Within-group SS
            for (const value of values) {
                ssWithin += (value - groupMeans[key]) ** 2;
            }
        }
    }

    // Degrees of freedom
    const k = Object.keys(groups).length; // Number of groups
    const dfBetween = k - 1;
    const dfWithin = grandN - k;
    const dfTotal = grandN - 1;

    // Mean Squares
    const msBetween = ssBetween / dfBetween;
    const msWithin = ssWithin / dfWithin;

    // F-statistic
    const fStatistic = msBetween / msWithin;

    // P-value using F-distribution
    const pValue = 1 - fCDF(fStatistic, dfBetween, dfWithin);

    // Effect size: eta-squared
    const etaSquared = ssBetween / (ssBetween + ssWithin);

    // Effect size: omega-squared (less biased)
    const omegaSquared = (ssBetween - dfBetween * msWithin) / (ssBetween + ssWithin + msWithin);

    return {
        fStatistic,
        dfBetween,
        dfWithin,
        pValue,
        significant: pValue < 0.05,
        etaSquared,
        omegaSquared,
        groupMeans,
        groupSizes,
        ssTotal: ssBetween + ssWithin,
        ssBetween,
        ssWithin,
        interpretation: interpretANOVA(pValue, etaSquared)
    };
}

/**
 * Kruskal-Wallis Test (non-parametric alternative to ANOVA)
 * Tests whether distributions differ across gap types
 *
 * @returns {Object} Kruskal-Wallis test results
 */
export function kruskalWallisTest() {
    const data = generateCorrelationData().filter(d => d.state !== 'start');

    // Group by gap type
    const groups = {
        2: [],
        4: [],
        6: [],
        other: []
    };

    data.forEach(d => {
        const key = d.gap === 2 ? '2' : d.gap === 4 ? '4' : d.gap === 6 ? '6' : 'other';
        groups[key].push(d.cyclicPrecision);
    });

    // Combine all values and assign ranks
    const allValues = [];
    for (const [key, values] of Object.entries(groups)) {
        values.forEach(val => allValues.push({ value: val, group: key }));
    }

    // Sort and assign ranks
    allValues.sort((a, b) => a.value - b.value);
    const ranks = getRanksWithTies(allValues.map(v => v.value));

    // Assign ranks back to groups
    const groupRanks = { 2: [], 4: [], 6: [], other: [] };
    allValues.forEach((item, idx) => {
        groupRanks[item.group].push(ranks[idx]);
    });

    // Calculate Kruskal-Wallis H statistic
    const n = allValues.length;
    let h = 0;

    for (const [key, rankList] of Object.entries(groupRanks)) {
        if (rankList.length > 0) {
            const ni = rankList.length;
            const ri = rankList.reduce((sum, rank) => sum + rank, 0);
            h += (ri * ri) / ni;
        }
    }

    h = (12 / (n * (n + 1))) * h - 3 * (n + 1);

    // Degrees of freedom: k - 1 (k = number of groups)
    const k = Object.keys(groups).filter(key => groups[key].length > 0).length;
    const df = k - 1;

    // P-value using chi-square distribution
    const pValue = 1 - chiSquareCDF(h, df);

    return {
        hStatistic: h,
        df,
        pValue,
        significant: pValue < 0.05,
        groupRankSums: Object.fromEntries(
            Object.entries(groupRanks).map(([key, ranks]) => [
                key,
                ranks.reduce((sum, r) => sum + r, 0)
            ])
        ),
        interpretation: interpretKruskalWallis(pValue)
    };
}

/**
 * Get ranks with tie handling (average rank for ties)
 */
function getRanksWithTies(arr) {
    const indexed = arr.map((val, idx) => ({ val, idx }));
    indexed.sort((a, b) => a.val - b.val);

    const ranks = new Array(arr.length);

    let i = 0;
    while (i < indexed.length) {
        let j = i;
        while (j < indexed.length && indexed[j].val === indexed[i].val) {
            j++;
        }

        const avgRank = (i + j + 1) / 2;
        for (let k = i; k < j; k++) {
            ranks[indexed[k].idx] = avgRank;
        }

        i = j;
    }

    return ranks;
}

/**
 * Chi-square CDF approximation
 */
function chiSquareCDF(x, df) {
    if (x <= 0) return 0;
    if (df === 1) return 2 * normalCDF(Math.sqrt(x)) - 1;
    if (df === 2) return 1 - Math.exp(-x / 2);

    // Wilson-Hilferty approximation
    const z = Math.pow(x / df, 1/3) - (1 - 2/(9*df));
    const w = z / Math.sqrt(2/(9*df));
    return normalCDF(w);
}

/**
 * F-distribution CDF approximation
 */
function fCDF(f, df1, df2) {
    if (f <= 0) return 0;

    // Use beta distribution relationship
    // F(f; df1, df2) = I_x(df1/2, df2/2) where x = df1*f / (df1*f + df2)

    const x = (df1 * f) / (df1 * f + df2);

    // Approximate using normal distribution for large df
    if (df1 > 30 && df2 > 30) {
        const z = (Math.log(f) - (1/df2 - 1/df1)/2) / Math.sqrt(1/df1 + 1/df2);
        return normalCDF(z);
    }

    // For smaller df, use regularized incomplete beta function approximation
    return incompleteBeta(x, df1/2, df2/2);
}

/**
 * Incomplete beta function (simplified approximation)
 */
function incompleteBeta(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    // Continued fraction approximation
    let result = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - logBeta(a, b));
    return result * betaContinuedFraction(x, a, b);
}

function logBeta(a, b) {
    return logGamma(a) + logGamma(b) - logGamma(a + b);
}

function logGamma(x) {
    // Stirling's approximation
    if (x < 12) {
        return Math.log(gamma(x));
    }
    return (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI);
}

function gamma(x) {
    // Lanczos approximation
    const g = 7;
    const coef = [
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
    ];

    if (x < 0.5) {
        return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
    }

    x -= 1;
    let a = coef[0];
    for (let i = 1; i < g + 2; i++) {
        a += coef[i] / (x + i);
    }

    const t = x + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}

function betaContinuedFraction(x, a, b, maxIter = 100, epsilon = 1e-10) {
    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;
    let c = 1;
    let d = 1 - qab * x / qap;

    if (Math.abs(d) < epsilon) d = epsilon;
    d = 1 / d;
    let h = d;

    for (let m = 1; m <= maxIter; m++) {
        const m2 = 2 * m;
        let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < epsilon) d = epsilon;
        c = 1 + aa / c;
        if (Math.abs(c) < epsilon) c = epsilon;
        d = 1 / d;
        h *= d * c;

        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < epsilon) d = epsilon;
        c = 1 + aa / c;
        if (Math.abs(c) < epsilon) c = epsilon;
        d = 1 / d;
        const del = d * c;
        h *= del;

        if (Math.abs(del - 1) < epsilon) break;
    }

    return h;
}

/**
 * Standard normal CDF
 */
function normalCDF(z) {
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const d = 0.3989423 * Math.exp(-z * z / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return z > 0 ? 1 - p : p;
}

/**
 * Interpretation functions
 */
function interpretChiSquare(pValue, cramersV) {
    let effectSize;
    if (cramersV < 0.1) effectSize = 'negligible';
    else if (cramersV < 0.3) effectSize = 'small';
    else if (cramersV < 0.5) effectSize = 'medium';
    else effectSize = 'large';

    const significant = pValue < 0.05 ? 'statistically significant' : 'not statistically significant';

    return {
        effectSize,
        significant,
        summary: `Chi-square test shows ${effectSize} effect (V = ${cramersV.toFixed(3)}, p = ${pValue.toFixed(4)}), ${significant} at α = 0.05`
    };
}

function interpretANOVA(pValue, etaSquared) {
    let effectSize;
    if (etaSquared < 0.01) effectSize = 'negligible';
    else if (etaSquared < 0.06) effectSize = 'small';
    else if (etaSquared < 0.14) effectSize = 'medium';
    else effectSize = 'large';

    const significant = pValue < 0.05 ? 'statistically significant' : 'not statistically significant';

    return {
        effectSize,
        significant,
        summary: `ANOVA shows ${effectSize} effect (η² = ${etaSquared.toFixed(3)}, p = ${pValue.toFixed(4)}), ${significant} at α = 0.05`
    };
}

function interpretKruskalWallis(pValue) {
    const significant = pValue < 0.05 ? 'statistically significant' : 'not statistically significant';

    return {
        significant,
        summary: `Kruskal-Wallis test is ${significant} (p = ${pValue.toFixed(4)}) at α = 0.05`
    };
}

/**
 * Run all hypothesis tests
 */
export function runAllHypothesisTests() {
    return {
        chiSquare: chiSquareTest(),
        anova: anovaTest(),
        kruskalWallis: kruskalWallisTest()
    };
}
