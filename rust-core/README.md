# zeta-walker Rust Core

High-performance prime gap and cyclic precision data generator.

## Why Rust?

The Rust implementation provides **25-50x faster** data generation compared to JavaScript, enabling analysis of 10,000+ primes with proper statistical power.

**Performance Comparison**:
- **JS**: ~50ms for 200 primes
- **Rust**: ~1-2ms for 200 primes
- **Rust**: ~100ms for 10,000 primes
- **Rust**: ~1-2s for 200,000 primes

## Installation

### Prerequisites

Install Rust toolchain (if not already installed):
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Build

```bash
cd rust-core
cargo build --release
```

The compiled binary will be at `target/release/zeta-walker`.

## Usage

### Basic Usage

Generate data for first 200 primes (2 to 1223):
```bash
cargo run --release
```

### Custom Range

Generate data for primes in range [2, 10000]:
```bash
cargo run --release -- --start 2 --end 10000
```

### Output to Files

Generate both JSON and CSV:
```bash
cargo run --release -- \
  --start 2 \
  --end 10000 \
  --json ../data/correlation-data.json \
  --csv ../data/correlation-data.csv
```

### Quiet Mode

Suppress progress messages:
```bash
cargo run --release -- --quiet --json output.json
```

## Output Schema

The generated data matches the JavaScript schema with an additional field:

```json
{
  "prime": 7,
  "gap": 2,
  "state": "core_law",
  "gapDirection": "down",
  "period": 6,
  "cyclicPrecision": 1.0,
  "isFullReptend": true
}
```

### Fields

- **prime**: The prime number
- **gap**: Gap from previous prime (null for first prime)
- **state**: Gap classification
  - `"start"`: First prime
  - `"core_law"`: g1 = 2 (twin primes)
  - `"transition"`: g1 = 4
  - `"chaotic"`: g1 = 6
  - `"other"`: g1 > 6
- **gapDirection**: Change in gap from previous (null if not applicable)
  - `"up"`: Current gap > previous gap
  - `"down"`: Current gap < previous gap
  - `"flat"`: Current gap == previous gap
- **period**: Multiplicative order of 10 mod p (decimal repetend length)
- **cyclicPrecision**: Normalized precision (period / (p-1)), or 0 for p ∈ {2,5}
- **isFullReptend**: Boolean, true if period == p-1

## Integration with Node.js

The Rust binary can be called from Node.js scripts:

```javascript
import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);

async function generateDataRust(start, end, jsonPath, csvPath) {
  const cmd = `cd rust-core && cargo run --release -- \\
    --start ${start} --end ${end} \\
    --json ${jsonPath} --csv ${csvPath} --quiet`;

  await execAsync(cmd);
}
```

Or use the npm scripts defined in `package.json`:
```bash
npm run data:rust        # Generate default dataset
npm run data:large       # Generate 200,000 primes
```

## Algorithm Details

### Prime Generation

Uses **segmented sieve of Eratosthenes** for efficient prime finding:
1. Generate base primes up to √(end) using simple sieve
2. Use segmented sieve for primes in [start, end]
3. Memory efficient for large ranges

### Multiplicative Order Calculation

Computes ord₁₀(p) using factorization optimization:
1. Start with candidate = p-1
2. Factor p-1 into prime powers
3. For each prime factor q, test if 10^(ord/q) ≡ 1 (mod p)
4. Divide out factors while condition holds
5. Result is minimal multiplicative order

**Complexity**: O(√(p-1)) for factorization, O(log p) for modular exponentiation

### Gap Classification

Two classification systems:

1. **State** (value-based):
   - Based on absolute gap size
   - Matches original JS classification
   - Used for correlation analysis

2. **GapDirection** (dynamics-based):
   - Based on change between consecutive gaps
   - Captures acceleration/deceleration
   - Useful for spectral analysis

## Performance Tips

### For Large Datasets

Use `--release` flag (optimizations enabled):
```bash
cargo run --release -- --start 2 --end 1000000
```

### Memory Usage

The segmented sieve uses O(√n) memory, so even generating primes up to 10^9 uses minimal RAM.

### Parallel Processing

To analyze multiple ranges in parallel:
```bash
# Terminal 1
cargo run --release -- --start 2 --end 100000 --json data1.json &

# Terminal 2
cargo run --release -- --start 100001 --end 200000 --json data2.json &
```

## Testing

Run tests:
```bash
cargo test
```

Run with output:
```bash
cargo test -- --nocapture
```

## Benchmarking

Compare with JavaScript implementation:
```bash
# JavaScript (via Node)
npm run export-data  # ~50ms for 200 primes

# Rust
cargo run --release -- --start 2 --end 1223  # ~1-2ms
```

## Future Enhancements

Planned features:
- [ ] **WASM binding** for browser-based generation
- [ ] **Native Node.js binding** via napi-rs (eliminate CLI overhead)
- [ ] **Multiple bases** (not just base-10)
- [ ] **Artin's conjecture flags** (primitive root checks)
- [ ] **Streaming output** for very large datasets
- [ ] **Parallel prime generation** using rayon

## License

MIT (same as parent project)
