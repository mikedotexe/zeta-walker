# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**zeta-walker v0.2.0+** is a publication-grade mathematical research tool that investigates correlations between:

1. **Prime Gap Dynamics**: Distribution and acceleration patterns of gaps between consecutive primes
2. **Cyclic Precision**: Multiplicative order of 10 modulo prime p, determining decimal repetend properties

**Architecture**: Rust (high-performance data generation) + JavaScript (statistical analysis) with zero external statistical dependencies.

## Research Hypothesis

**Central Question**: Do prime gap patterns correlate with cyclic precision of decimal expansions?

**Dual Investigation**:
1. **Gap Value-Based**: Groups by gap size (g=2, 4, 6, >6)
2. **Gap Acceleration-Based**: Groups by gap dynamics (baseline, up, down, flat)

**Current Findings** (n=17,982):
- **Linear correlation**: r ≈ 0.009, p ≈ 1.0 (no correlation)
- **Value-based ANOVA**: F(3, 17978) = 71.17, p < 0.0001 ✅ **SIGNIFICANT**
- **Acceleration-based ANOVA**: F(3, 17978) = 3.16, p = 0.023 ✅ **SIGNIFICANT**

**Interpretation**: No linear trend, but categorical differences exist - particularly in acceleration-based grouping.

## Mathematical Foundations

### 1. Full Reptend Primes

A prime `p` is a **full reptend prime** if 10 is a primitive root modulo `p`:
- Multiplicative order ord₁₀(p) = p-1
- Decimal expansion of 1/p has maximal period
- Example: 1/7 = 0.142857... (period 6 = 7-1)

**References**:
- OEIS A001913: Full reptend primes
- Kutsenko, K. (2021). "Cyclic prime numbers." arXiv:2105.04400
- Midy's Theorem (1836): Properties of even-period expansions

**Known Full Reptend Primes**: 7, 17, 19, 23, 29, 47, 59, 61, 97, 109, 113, 131, 149, 167, 179, 181, 193...

### 2. Cyclic Precision

**Definition**: `cyclicPrecision = ord₁₀(p) / (p-1)`

Where ord₁₀(p) is the smallest k such that 10^k ≡ 1 (mod p).

**Properties**:
- Range: (0, 1] for p ∉ {2, 5}
- Equals 1.0 ⟺ p is a full reptend prime
- Equals 0 for p ∈ {2, 5} (special cases)

**Implementation**: `rust-core/src/lib.rs::decimal_period_and_flags()`

**Verification**: Results match OEIS A002371 (period of 1/n)

### 3. Prime Gap Classification

#### Value-Based (Legacy)
- **g₁ = 2**: Twin primes (minimal gap)
- **g₁ = 4**: Moderate gap
- **g₁ = 6**: Larger gap
- **g₁ > 6**: Very large gap

#### Acceleration-Based (v0.2.0)
- **baseline**: First or second prime (no previous gap to compare)
- **up**: Gap increasing (g > g_prev)
- **down**: Gap decreasing (g < g_prev)
- **flat**: Gap constant (g = g_prev)

**Rationale**: Tests whether gap *dynamics* (transitions) correlate more strongly than gap *values*.

### 4. Mathematical Invariants (Verified by Rust)

**Enforced by `rust-core/src/checks.rs`**:
1. ✅ `period | (p-1)` - Divisibility (Fermat's Little Theorem)
2. ✅ `10^period ≡ 1 (mod p)` - Group property
3. ✅ `cyclicPrecision = period/(p-1)` - Definition
4. ✅ `isFullReptend ⟺ period = p-1` - Flag correctness
5. ✅ Minimality: No proper divisor of period yields 1

Run verification: `cargo run --release -- --start 3 --end 50000 --verify`

## Architecture

### System Layers

```
┌─────────────────────────────────────────────┐
│  Statistical Analysis (JavaScript)          │  ← Pearson, ANOVA, Kruskal
├─────────────────────────────────────────────┤
│  Data Generation (Rust)                     │  ← Sieve, ord₁₀, gaps
├─────────────────────────────────────────────┤
│  Verification (Rust)                        │  ← Mathematical invariants
├─────────────────────────────────────────────┤
│  Numerical Correctness (JavaScript)         │  ← Distribution CDF tests
└─────────────────────────────────────────────┘
```

### Data Pipeline

```
Sieve of Eratosthenes → Prime Stream
                             ↓
                    Gap Classification (baseline/up/down/flat)
                             ↓
                    ord₁₀(p) Calculation → Cyclic Precision
                             ↓
                    JSON/CSV Export → Statistical Analysis
                             ↓
                    [Gap-Based ANOVA] + [State-Based ANOVA]
```

## Development Commands

### Setup
```bash
# Prerequisites: Rust (stable), Node 18+
# No npm install needed - zero JS dependencies!
```

### Build + Generate + Analyze
```bash
npm run all              # Full pipeline (3-200,000)
npm run generate:big     # Larger dataset (3-1,000,000)
```

### Testing
```bash
npm test                 # JS unit tests (numerics)
npm run verify:rust      # Rust build + invariant checks
npm run check            # All tests (JS + Rust)
```

### Analysis Scripts
```bash
npm run stats            # Gap-based analysis (2/4/6/>6)
npm run stats:state      # Acceleration-based analysis (baseline/up/down/flat)
```

### Direct Rust Usage
```bash
cd rust-core
cargo build --release

# Generate with verification
cargo run --release -- \
  --start 3 \
  --end 200000 \
  --json ../data/output.json \
  --csv ../data/output.csv \
  --verify

# Output:
# wrote JSON -> ../data/output.json
# wrote CSV  -> ../data/output.csv
# verify: OK (checked 17983 primes)
```

## File Structure

```
zeta-walker/
├── rust-core/               # High-performance data generation
│   ├── src/
│   │   ├── lib.rs          # Prime sieve, ord₁₀, gap classification
│   │   ├── checks.rs       # Mathematical invariant verification
│   │   └── main.rs         # CLI with --verify flag
│   ├── Cargo.toml
│   └── target/release/
│       └── zeta-walker     # Binary
├── src/                     # Statistical analysis (JavaScript)
│   ├── numerics.js         # Lanczos gamma, incomplete beta/gamma
│   ├── stats.test.js       # Unit tests (Node.js built-in test runner)
│   ├── run-statistical-analysis.js         # Gap-based analysis
│   ├── run-statistical-analysis-by-state.js # State-based analysis
│   ├── run-all.js          # Integrated pipeline
│   ├── math.js             # Legacy visualization math (unused)
│   ├── verify.js           # OEIS verification
│   └── export-data.js      # Data export utilities
├── data/                    # Generated datasets
│   ├── correlation-data.json   (2.5MB for n≈18K)
│   └── correlation-data.csv    (548KB for n≈18K)
├── results/
│   ├── statistical-analysis/
│   │   ├── results.json         # Gap-based results
│   │   └── by-state.json        # State-based results
│   └── summary.md               # Human-friendly summary
├── .github/workflows/
│   └── stats.yml           # CI/CD: tests + verification
├── package.json
├── README.md
├── ERRATA.md               # Statistical corrections + hardening docs
├── STATISTICAL-FINDINGS-VALUE-BASED.md
├── LICENSE                 # MIT
└── CLAUDE.md               # This file
```

## Research Workflow

### Session-to-Session Continuity

**Mathematical Rigor**:
1. All data generation has corresponding verification (`--verify` flag)
2. All numerical methods have unit tests (`npm test`)
3. CI/CD gates on test passage (`.github/workflows/stats.yml`)

**Reproducibility**:
1. Deterministic: Same input range → same output data
2. Verifiable: Mathematical invariants checked on every run
3. Documented: ERRATA.md tracks all corrections and changes

### Extending the Prime Range

Current default: 3 to 200,000 (~17,982 primes)

**To scale up**:
```bash
npm run generate:big  # 3 to 1,000,000 (~78,498 primes)
npm run stats
npm run stats:state
```

**Performance**:
- n=200,000: ~2 seconds (Rust), ~1 second (JS analysis)
- n=1,000,000: ~10 seconds (Rust), ~5 seconds (JS analysis)

**Verification**: Always run with `--verify` to ensure mathematical correctness.

### Adding New Hypotheses

**Process**:
1. **Formulate**: State hypothesis mathematically
2. **Implement** (Rust): Add to `generate_correlation_data()` in `lib.rs`
3. **Verify** (Rust): Add checks to `checks.rs`
4. **Analyze** (JavaScript): Create new analysis script
5. **Test**: Add unit tests for new computations
6. **Document**: Update ERRATA.md with findings

**Example**: To add "gap doubling" analysis:
```rust
// In lib.rs, Record struct
pub gap_doubled: bool,  // gap = 2 * prev_gap

// In generate_correlation_data
let gap_doubled = match (gap, prev_gap) {
    (Some(g), Some(gp)) => g == 2 * gp,
    _ => false,
};
```

## Testing Strategy

### Unit Tests (JavaScript)

**File**: `src/stats.test.js`

**Coverage**:
- ✅ Beta function symmetry: `I_x(a,b) = 1 - I_{1-x}(b,a)`
- ✅ χ² distribution: `S(x, df=2) = e^{-x/2}`
- ✅ t-distribution: `p(t=0) = 1`
- ✅ F-distribution: `p(F=0) = 1`, monotone decreasing
- ✅ Gamma Q: `Q(s,0) = 1`, tail decays

**Run**: `npm test` (uses Node.js built-in test runner, zero deps!)

### Verification (Rust)

**File**: `rust-core/src/checks.rs`

**Coverage**:
- ✅ Period divisibility
- ✅ Group property (10^period ≡ 1)
- ✅ Cyclic precision definition
- ✅ Full reptend flag
- ✅ Minimality of multiplicative order

**Run**: `npm run verify:rust`

### Integration Tests (CI/CD)

**File**: `.github/workflows/stats.yml`

**Steps**:
1. JS unit tests
2. Rust build + tests
3. Invariant verification (3-50,000)
4. Data generation (3-200,000)
5. Dual analysis (gap + state)
6. Artifact upload

**Trigger**: Every push to main/master

## Statistical Methods

### Implemented (Zero External Dependencies!)

**Custom implementations** (src/numerics.js):
- Lanczos log-gamma approximation
- Regularized incomplete beta (Lentz continued fraction)
- Regularized incomplete gamma
- t-distribution CDF (two-sided)
- F-distribution survival function
- χ² survival function

**Analysis** (src/run-statistical-analysis.js):
- Pearson correlation (r, t-test, 95% CI via Fisher z-transform)
- Spearman rank correlation
- ANOVA (F-test, η², ω²)
- Kruskal-Wallis (non-parametric)
- χ² independence test + Cramér's V
- Bonferroni & Benjamini-Hochberg corrections
- Power analysis

**Philosophy**: Transparent, auditable statistical methods without "black box" libraries.

## Important Notes

### Mathematical Precision

- JavaScript safe integer range: 2^53-1 (9,007,199,254,740,991)
- Current implementation safe for primes up to ~10^7
- Rust uses `u64` (up to 2^64-1)

**For primes beyond 10^15**: Migrate ord₁₀ calculation to use modular exponentiation with larger types.

### Zero External Dependencies

**Rationale**: Publication-grade research should be reproducible without fragile dependency chains.

**Benefits**:
- Code runs in 10 years without `npm install` issues
- Transparent numerical methods (no vendor lock-in)
- Easier to audit and trust results
- Faster CI/CD (no dependency resolution)

**Only dependencies**:
- **Rust**: clap, serde, csv, anyhow (all stable, widely-used)
- **JavaScript**: Node.js built-ins only (fs, path, test)

### Base-10 Specificity

Cyclic precision is **base-10 specific** (multiplicative order of 10 mod p).

**Different bases yield different landscapes**:
- Base 2: `ord₂(p)` - Binary repetends
- Base 3: `ord₃(p)` - Ternary repetends
- Base 16: `ord₁₆(p)` - Hexadecimal repetends

**Future work**: Parameterize by base for comparative research.

## External Validation Resources

### OEIS Sequences
- **A002371**: Period of decimal expansion of 1/n (validates ord₁₀)
- **A001913**: Full reptend primes
- **A001223**: Prime gaps
- **A005597**: Primes with primitive root 10

### Academic References
1. Kutsenko, K. (2021). Cyclic prime numbers. arXiv:2105.04400
2. Wolf, M. (2004). The gaps between the gaps. Physica A
3. Zhang, Y. (2013). Bounded gaps between primes. Annals of Mathematics

### Online Calculators
- Wolfram Alpha: Verify ord₁₀(p) calculations
- SageMath: Number theory computations
- PARI/GP: High-precision arithmetic

## Research Ethics

**Open Science Principles**:
- ✅ Document negative results (falsification is valuable)
- ✅ Cite all sources (see ERRATA.md)
- ✅ Share data openly (MIT license)
- ✅ Maintain reproducibility (deterministic pipeline)
- ✅ Transparent methods (no proprietary libraries)

**Current Status**:
- Hypothesis: Gap patterns correlate with cyclic precision
- **Linear correlation**: ❌ REJECTED (r ≈ 0, p ≈ 1.0)
- **Categorical differences**: ✅ CONFIRMED (ANOVA p < 0.0001)
- **Acceleration dynamics**: ✅ PROMISING (state-based ANOVA p = 0.023)

---

**Last Updated**: November 1, 2025 (v0.2.0+ Hardened)
**Mathematical Verification**: ✅ All invariants enforced via Rust checks
**Current Prime Range**: 3-200,000 (n≈17,982 default), scalable to 1,000,000+
**Test Coverage**: 5/5 JS unit tests passing, 17,983 primes verified
**Statistical Software**: Custom JavaScript (Lanczos/Reg. Incomplete Beta validated)
