/**
 * Run Complete Statistical Analysis
 *
 * Publication-grade statistical analysis for zeta-walker hypothesis
 */

import { analyzeGapPrecisionCorrelation } from './stats/correlation.js';
import { runAllHypothesisTests } from './stats/hypothesis-tests.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n🔬 Running Statistical Analysis for zeta-walker Hypothesis\n');
console.log('═'.repeat(60));
console.log('\n');

// Run correlation analysis
console.log('📊 CORRELATION ANALYSIS\n');
const correlation = analyzeGapPrecisionCorrelation();

console.log(`Sample Size: ${correlation.sampleSize}`);
console.log('');

console.log('Pearson Correlation:');
console.log(`  r = ${correlation.pearson.r.toFixed(4)}`);
console.log(`  t(${correlation.pearson.df}) = ${correlation.pearson.t.toFixed(4)}`);
console.log(`  p-value = ${correlation.pearson.pValue.toFixed(6)}`);
console.log(`  95% CI: [${correlation.pearson.confidenceInterval.lower.toFixed(4)}, ${correlation.pearson.confidenceInterval.upper.toFixed(4)}]`);
console.log(`  ${correlation.pearson.significant ? '✅ SIGNIFICANT' : '❌ NOT SIGNIFICANT'} at α = 0.05`);
console.log('');

console.log('Spearman Correlation (non-parametric):');
console.log(`  ρ = ${correlation.spearman.rho.toFixed(4)}`);
console.log(`  t(${correlation.spearman.df}) = ${correlation.spearman.t.toFixed(4)}`);
console.log(`  p-value = ${correlation.spearman.pValue.toFixed(6)}`);
console.log(`  ${correlation.spearman.significant ? '✅ SIGNIFICANT' : '❌ NOT SIGNIFICANT'} at α = 0.05`);
console.log('');

console.log('Interpretation:');
console.log(`  ${correlation.interpretation.summary}`);
console.log('');

console.log('Group Means:');
for (const [key, stats] of Object.entries(correlation.groupMeans)) {
    console.log(`  ${key}: M = ${stats.meanPrecision.toFixed(2)}, SD = ${stats.sdPrecision.toFixed(2)}, n = ${stats.n}`);
}
console.log('\n');

// Run hypothesis tests
console.log('═'.repeat(60));
console.log('\n');
console.log('🧪 HYPOTHESIS TESTING\n');

const tests = runAllHypothesisTests();

// Chi-Square Test
console.log('1. Chi-Square Test of Independence');
console.log('   H₀: Gap type and full reptend status are independent');
console.log('   H₁: Gap type and full reptend status are dependent\n');

console.log(`   χ²(${tests.chiSquare.df}) = ${tests.chiSquare.chiSquare.toFixed(4)}`);
console.log(`   p-value = ${tests.chiSquare.pValue.toFixed(6)}`);
console.log(`   Cramér's V = ${tests.chiSquare.cramersV.toFixed(4)} (${tests.chiSquare.interpretation.effectSize} effect)`);
console.log(`   ${tests.chiSquare.significant ? '✅ REJECT H₀' : '❌ FAIL TO REJECT H₀'} at α = 0.05\n`);

console.log('   Contingency Table:');
console.log('   ┌─────────┬────────────────┬──────────────────┐');
console.log('   │  Gap    │  Full Reptend  │  Not Full Reptend │');
console.log('   ├─────────┼────────────────┼──────────────────┤');
for (const [gap, counts] of Object.entries(tests.chiSquare.contingencyTable)) {
    console.log(`   │  g1=${gap.padEnd(3)} │      ${String(counts.fullReptend).padStart(3)}       │        ${String(counts.notFullReptend).padStart(3)}        │`);
}
console.log('   └─────────┴────────────────┴──────────────────┘');
console.log('');

// ANOVA
console.log('2. One-Way ANOVA');
console.log('   H₀: All gap types have equal mean cyclic precision');
console.log('   H₁: At least one gap type has different mean\n');

console.log(`   F(${tests.anova.dfBetween}, ${tests.anova.dfWithin}) = ${tests.anova.fStatistic.toFixed(4)}`);
console.log(`   p-value = ${tests.anova.pValue.toFixed(6)}`);
console.log(`   η² = ${tests.anova.etaSquared.toFixed(4)} (${tests.anova.interpretation.effectSize} effect)`);
console.log(`   ω² = ${tests.anova.omegaSquared.toFixed(4)} (less biased estimate)`);
console.log(`   ${tests.anova.significant ? '✅ REJECT H₀' : '❌ FAIL TO REJECT H₀'} at α = 0.05\n`);

console.log('   Group Means:');
for (const [gap, mean] of Object.entries(tests.anova.groupMeans)) {
    console.log(`   g1=${gap}: M = ${mean.toFixed(2)} (n = ${tests.anova.groupSizes[gap]})`);
}
console.log('');

// Kruskal-Wallis
console.log('3. Kruskal-Wallis Test (non-parametric)');
console.log('   H₀: All gap types have equal distributions');
console.log('   H₁: At least one gap type has different distribution\n');

console.log(`   H(${tests.kruskalWallis.df}) = ${tests.kruskalWallis.hStatistic.toFixed(4)}`);
console.log(`   p-value = ${tests.kruskalWallis.pValue.toFixed(6)}`);
console.log(`   ${tests.kruskalWallis.significant ? '✅ REJECT H₀' : '❌ FAIL TO REJECT H₀'} at α = 0.05\n`);

// Overall conclusion
console.log('═'.repeat(60));
console.log('\n');
console.log('📝 OVERALL CONCLUSION\n');

const allSignificant = correlation.pearson.significant && tests.chiSquare.significant && tests.anova.significant;

if (allSignificant) {
    console.log('✅ HYPOTHESIS SUPPORTED');
    console.log('\nAll statistical tests show significant results:');
    console.log('  • Correlation test: SIGNIFICANT negative correlation');
    console.log('  • Chi-square test: SIGNIFICANT association');
    console.log('  • ANOVA: SIGNIFICANT group differences');
    console.log('\n  There is strong statistical evidence that prime gap type');
    console.log('  correlates with cyclic precision properties.\n');
} else {
    console.log('⚠️  MIXED RESULTS');
    console.log('\nSome tests show significance, others do not:');
    console.log(`  • Correlation test: ${correlation.pearson.significant ? 'SIGNIFICANT' : 'NOT SIGNIFICANT'}`);
    console.log(`  • Chi-square test: ${tests.chiSquare.significant ? 'SIGNIFICANT' : 'NOT SIGNIFICANT'}`);
    console.log(`  • ANOVA: ${tests.anova.significant ? 'SIGNIFICANT' : 'NOT SIGNIFICANT'}`);
    console.log('\n  Further investigation needed, possibly with larger dataset.\n');
}

// Export results to JSON
const resultsDir = path.join(__dirname, '../results/statistical-analysis');
if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
}

const results = {
    timestamp: new Date().toISOString(),
    hypothesis: 'Prime gap type correlates with cyclic precision',
    correlation,
    hypothesisTests: tests,
    conclusion: allSignificant ? 'supported' : 'mixed'
};

const jsonPath = path.join(resultsDir, 'results.json');
fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
console.log(`📁 Results exported to: ${jsonPath}\n`);

console.log('═'.repeat(60));
console.log('');
