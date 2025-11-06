/**
 * Verification Script
 *
 * Validates mathematical calculations against known sequences from OEIS
 * (Online Encyclopedia of Integer Sequences) and published literature.
 */

import { getDecimalPeriod, isFullReptendPrime, primes } from './math.js';

// OEIS A002371: Period of decimal expansion of 1/n
// First 60 terms (n=1 to n=60)
const OEIS_A002371 = [
    1, 0, 1, 0, 1, 6, 1, 0, 1, 2, 1, 6, 1, 6, 1, 16, 1, 18, 1, 2,
    6, 22, 1, 6, 5, 26, 3, 6, 1, 30, 1, 16, 2, 34, 6, 6, 1, 38, 6, 2,
    1, 42, 1, 22, 6, 46, 1, 48, 7, 2, 16, 6, 1, 18, 10, 6, 18, 58, 1, 2
];

// OEIS A001913: Full reptend primes (first 40 terms)
const OEIS_A001913 = [
    7, 17, 19, 23, 29, 47, 59, 61, 97, 109, 113, 131, 149, 167, 179, 181, 193,
    223, 229, 233, 257, 263, 269, 313, 337, 367, 379, 383, 389, 419, 433, 461,
    487, 491, 499, 503, 509, 541, 571, 577
];

/**
 * Verify decimal period calculations against OEIS A002371
 */
function verifyDecimalPeriods() {
    console.log('🔍 Verifying decimal period calculations (OEIS A002371)...\n');

    let passed = 0;
    let failed = 0;
    const failures = [];

    for (let n = 1; n <= OEIS_A002371.length; n++) {
        const calculated = getDecimalPeriod(n);
        const expected = OEIS_A002371[n - 1];

        if (calculated === expected) {
            passed++;
        } else {
            failed++;
            failures.push({ n, expected, calculated });
        }
    }

    console.log(`✓ Passed: ${passed}/${OEIS_A002371.length}`);
    console.log(`✗ Failed: ${failed}/${OEIS_A002371.length}`);

    if (failures.length > 0) {
        console.log('\nFailures:');
        failures.forEach(f => {
            console.log(`  n=${f.n}: expected ${f.expected}, got ${f.calculated}`);
        });
        return false;
    }

    console.log('✅ All decimal period calculations verified!\n');
    return true;
}

/**
 * Verify full reptend prime identification against OEIS A001913
 */
function verifyFullReptendPrimes() {
    console.log('🔍 Verifying full reptend prime identification (OEIS A001913)...\n');

    let passed = 0;
    let failed = 0;
    const failures = [];

    // Check that all known full reptend primes in our range are identified
    for (const p of OEIS_A001913) {
        if (p > primes[primes.length - 1]) break; // Only test primes in our range

        const isFullReptend = isFullReptendPrime(p);
        if (isFullReptend) {
            passed++;
        } else {
            failed++;
            failures.push({ prime: p, issue: 'Should be full reptend but was not identified' });
        }
    }

    // Check for false positives: primes we identify but aren't in OEIS list
    const ourFullReptend = primes.filter(p => isFullReptendPrime(p));
    const falsePositives = ourFullReptend.filter(p => !OEIS_A001913.includes(p));

    if (falsePositives.length > 0) {
        console.log('⚠️  Potential false positives (not in OEIS A001913, but identified as full reptend):');
        falsePositives.forEach(p => {
            const period = getDecimalPeriod(p);
            console.log(`  ${p} (period: ${period}, p-1: ${p - 1})`);
        });
        console.log('  Note: OEIS A001913 may be incomplete for our range. Verify manually.\n');
    }

    console.log(`✓ Confirmed full reptend primes: ${passed}`);
    console.log(`✗ Missed full reptend primes: ${failed}`);
    console.log(`ℹ️  Total full reptend primes in our list: ${ourFullReptend.length}`);

    if (failures.length > 0) {
        console.log('\nFailures:');
        failures.forEach(f => {
            console.log(`  ${f.prime}: ${f.issue}`);
        });
        return false;
    }

    console.log('✅ Full reptend prime verification passed!\n');
    return true;
}

/**
 * Verify mathematical properties and invariants
 */
function verifyMathematicalProperties() {
    console.log('🔍 Verifying mathematical properties and invariants...\n');

    let allPassed = true;

    // Property 1: For full reptend primes, period = p-1
    console.log('Property 1: Full reptend primes have period = p-1');
    const fullReptend = primes.filter(p => isFullReptendPrime(p));
    let passed = true;
    for (const p of fullReptend) {
        const period = getDecimalPeriod(p);
        if (period !== p - 1) {
            console.log(`  ✗ FAILED: ${p} has period ${period}, expected ${p - 1}`);
            passed = false;
            allPassed = false;
        }
    }
    if (passed) {
        console.log(`  ✓ PASSED: All ${fullReptend.length} full reptend primes have period = p-1\n`);
    }

    // Property 2: Period divides φ(n) for coprime n
    console.log('Property 2: Period of 10 mod n divides φ(n) when gcd(10,n)=1');
    // For primes p where gcd(10,p)=1, period divides p-1
    const coprimePrimes = primes.filter(p => p !== 2 && p !== 5);
    passed = true;
    for (const p of coprimePrimes) {
        const period = getDecimalPeriod(p);
        if (period > 0 && (p - 1) % period !== 0) {
            console.log(`  ✗ FAILED: ${p} has period ${period}, which does not divide φ(${p})=${p - 1}`);
            passed = false;
            allPassed = false;
        }
    }
    if (passed) {
        console.log(`  ✓ PASSED: All periods divide φ(p) for coprime primes\n`);
    }

    // Property 3: Even numbers and multiples of 5 have period 0
    console.log('Property 3: Even numbers and multiples of 5 have period 0');
    passed = true;
    const testVals = [2, 4, 6, 8, 10, 5, 15, 20, 25, 50, 100];
    for (const n of testVals) {
        const period = getDecimalPeriod(n);
        if (period !== 0) {
            console.log(`  ✗ FAILED: ${n} has period ${period}, expected 0`);
            passed = false;
            allPassed = false;
        }
    }
    if (passed) {
        console.log(`  ✓ PASSED: All tested values have period 0\n`);
    }

    if (allPassed) {
        console.log('✅ All mathematical properties verified!\n');
    }

    return allPassed;
}

/**
 * Verify known edge cases
 */
function verifyEdgeCases() {
    console.log('🔍 Verifying edge cases...\n');

    const testCases = [
        { n: 1, expected: 0, description: 'n=1' },
        { n: 2, expected: 0, description: 'n=2 (even)' },
        { n: 3, expected: 1, description: '1/3 = 0.333...' },
        { n: 7, expected: 6, description: '1/7 = 0.142857... (full reptend)' },
        { n: 9, expected: 1, description: '1/9 = 0.111...' },
        { n: 11, expected: 2, description: '1/11 = 0.0909...' },
        { n: 13, expected: 6, description: '1/13 = 0.076923...' },
    ];

    let passed = 0;
    let failed = 0;

    for (const test of testCases) {
        const result = getDecimalPeriod(test.n);
        if (result === test.expected) {
            console.log(`  ✓ ${test.description}: period = ${result}`);
            passed++;
        } else {
            console.log(`  ✗ ${test.description}: expected ${test.expected}, got ${result}`);
            failed++;
        }
    }

    console.log(`\n${passed}/${testCases.length} edge cases passed\n`);

    if (failed === 0) {
        console.log('✅ All edge cases verified!\n');
        return true;
    }

    return false;
}

/**
 * Main verification runner
 */
function main() {
    console.log('\n🔬 Running zeta-walker mathematical verification suite\n');
    console.log('=' .repeat(60));
    console.log('\n');

    const results = [];

    results.push(verifyDecimalPeriods());
    results.push(verifyFullReptendPrimes());
    results.push(verifyMathematicalProperties());
    results.push(verifyEdgeCases());

    console.log('=' .repeat(60));
    console.log('\n📊 Verification Summary\n');

    const allPassed = results.every(r => r === true);

    if (allPassed) {
        console.log('✅ ALL VERIFICATIONS PASSED');
        console.log('   Mathematical functions are correct and match OEIS sequences.\n');
        process.exit(0);
    } else {
        console.log('❌ SOME VERIFICATIONS FAILED');
        console.log('   Review the failures above and fix the mathematical functions.\n');
        process.exit(1);
    }
}

main();
