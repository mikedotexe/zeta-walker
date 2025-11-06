/**
 * Data Export Utility
 *
 * Exports mathematical data to JSON and CSV formats for external verification
 * and statistical analysis in tools like Python, R, or spreadsheet software.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateCorrelationData, calculateGapStatistics, analyzeFullReptendPrimes } from './math.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

/**
 * Converts array of objects to CSV format
 */
function arrayToCSV(data, headers) {
    const csvRows = [];

    // Add header row
    csvRows.push(headers.join(','));

    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header];
            // Handle boolean and string values
            if (typeof value === 'boolean') return value ? 'true' : 'false';
            if (typeof value === 'string') return `"${value}"`;
            return value;
        });
        csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
}

/**
 * Export correlation data (main research dataset)
 */
function exportCorrelationData() {
    const data = generateCorrelationData();

    // Export as JSON
    const jsonPath = path.join(dataDir, 'correlation-data.json');
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
    console.log(`✓ Exported correlation data to ${jsonPath}`);
    console.log(`  ${data.length} data points`);

    // Export as CSV
    const csvPath = path.join(dataDir, 'correlation-data.csv');
    const headers = ['prime', 'gap', 'state', 'period', 'cyclicPrecision', 'isFullReptend'];
    const csv = arrayToCSV(data, headers);
    fs.writeFileSync(csvPath, csv);
    console.log(`✓ Exported correlation data to ${csvPath}`);
}

/**
 * Export gap statistics
 */
function exportGapStatistics() {
    const stats = calculateGapStatistics();

    const jsonPath = path.join(dataDir, 'gap-statistics.json');
    fs.writeFileSync(jsonPath, JSON.stringify(stats, null, 2));
    console.log(`✓ Exported gap statistics to ${jsonPath}`);
    console.log(`  Total primes: ${stats.totalPrimes}`);
    console.log(`  Average gap: ${stats.averageGap.toFixed(2)}`);
    console.log(`  Max gap: ${stats.maxGap}`);
    console.log(`  Min gap: ${stats.minGap}`);
}

/**
 * Export full reptend prime analysis
 */
function exportFullReptendAnalysis() {
    const analysis = analyzeFullReptendPrimes();
    const fullReptend = analysis.filter(a => a.isFullReptend);

    const jsonPath = path.join(dataDir, 'full-reptend-primes.json');
    fs.writeFileSync(jsonPath, JSON.stringify(fullReptend, null, 2));
    console.log(`✓ Exported full reptend primes to ${jsonPath}`);
    console.log(`  ${fullReptend.length} full reptend primes found`);

    // List them for verification
    const primeList = fullReptend.map(a => a.p).join(', ');
    console.log(`  Primes: ${primeList}`);
}

/**
 * Export statistical summary for research analysis
 */
function exportStatisticalSummary() {
    const data = generateCorrelationData().slice(1); // Skip first (g1=0)

    // Calculate statistics by gap type
    const byGap = {
        2: { count: 0, totalPrecision: 0, fullReptendCount: 0, primes: [] },
        4: { count: 0, totalPrecision: 0, fullReptendCount: 0, primes: [] },
        6: { count: 0, totalPrecision: 0, fullReptendCount: 0, primes: [] },
        other: { count: 0, totalPrecision: 0, fullReptendCount: 0, primes: [] }
    };

    data.forEach(d => {
        let key;
        if (d.gap === 2) key = '2';
        else if (d.gap === 4) key = '4';
        else if (d.gap === 6) key = '6';
        else key = 'other';

        byGap[key].count++;
        byGap[key].totalPrecision += d.cyclicPrecision;
        if (d.isFullReptend) byGap[key].fullReptendCount++;
        byGap[key].primes.push(d.prime);
    });

    // Calculate averages
    const summary = {};
    for (const [key, value] of Object.entries(byGap)) {
        summary[`gap_${key}`] = {
            count: value.count,
            averageCyclicPrecision: value.count > 0 ? value.totalPrecision / value.count : 0,
            fullReptendCount: value.fullReptendCount,
            fullReptendPercentage: value.count > 0 ? (value.fullReptendCount / value.count * 100) : 0,
            primes: value.primes
        };
    }

    const jsonPath = path.join(dataDir, 'statistical-summary.json');
    fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2));
    console.log(`✓ Exported statistical summary to ${jsonPath}`);

    // Print summary to console
    console.log('\n=== Statistical Summary by Gap Type ===');
    for (const [key, value] of Object.entries(summary)) {
        console.log(`\n${key}:`);
        console.log(`  Count: ${value.count}`);
        console.log(`  Avg Cyclic Precision: ${value.averageCyclicPrecision.toFixed(2)}`);
        console.log(`  Full Reptend Count: ${value.fullReptendCount} (${value.fullReptendPercentage.toFixed(1)}%)`);
    }
}

/**
 * Main export function
 */
function main() {
    console.log('\n🔬 Exporting zeta-walker mathematical data...\n');

    exportCorrelationData();
    console.log();

    exportGapStatistics();
    console.log();

    exportFullReptendAnalysis();
    console.log();

    exportStatisticalSummary();

    console.log('\n✅ All data exported successfully!');
    console.log(`📁 Data directory: ${dataDir}\n`);
}

main();
