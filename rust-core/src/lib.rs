use serde::Serialize;

#[derive(Serialize, Debug, Clone)]
#[allow(non_snake_case)]
pub struct Record {
    pub prime: u64,
    pub gap: Option<u64>,                 // previous gap: p_n - p_{n-1}
    pub state: String,                    // baseline | up | down | flat
    pub period: u64,                      // ord_10(p)
    #[serde(rename = "cyclicPrecision")]
    pub cyclicPrecision: f64,             // period/(p-1) or 0 for p in {2,5}
    #[serde(rename = "isFullReptend")]
    pub isFullReptend: bool,              // period == p-1
}

pub fn generate_correlation_data(start: u64, end: u64) -> Vec<Record> {
    let (lo, hi) = normalize_range(start, end);
    if lo > hi {
        return Vec::new();
    }

    let base_limit = (float_sqrt(hi) as u64).max(2);
    let base_primes = sieve_primes_up_to(base_limit);
    let primes = segmented_primes_in_range(lo, hi, &base_primes);

    let mut out = Vec::with_capacity(primes.len());
    let mut prev_prime: Option<u64> = None;
    let mut prev_gap: Option<u64> = None;

    for &p in &primes {
        let gap = prev_prime.map(|pp| p - pp);

        // state depends on comparing consecutive gaps
        let state = match (gap, prev_gap) {
            (None, _) => "baseline".to_string(),
            (Some(_), None) => "baseline".to_string(),
            (Some(g), Some(gprev)) => {
                if g > gprev { "up" } else if g < gprev { "down" } else { "flat" }.to_string()
            }
        };

        let (period, cp, full) = decimal_period_and_flags(p, &base_primes);

        out.push(Record {
            prime: p,
            gap,
            state,
            period,
            cyclicPrecision: cp,
            isFullReptend: full,
        });

        prev_gap = gap;
        prev_prime = Some(p);
    }

    out
}

fn normalize_range(a: u64, b: u64) -> (u64, u64) {
    let lo = a.min(b);
    let hi = a.max(b);
    let lo = lo.max(2);
    (lo, hi)
}

fn float_sqrt(n: u64) -> f64 {
    (n as f64).sqrt()
}

// Simple sieve to get primes up to `limit` (inclusive)
pub fn sieve_primes_up_to(limit: u64) -> Vec<u64> {
    if limit < 2 {
        return vec![];
    }
    let n = (limit + 1) as usize;
    let mut is_prime = vec![true; n];
    is_prime[0] = false;
    is_prime[1] = false;
    let mut p: usize = 2;
    while p * p <= limit as usize {
        if is_prime[p] {
            let mut j = p * p;
            while j <= limit as usize {
                is_prime[j] = false;
                j += p;
            }
        }
        p += 1;
    }
    let mut primes = Vec::new();
    for i in 2..=limit as usize {
        if is_prime[i] {
            primes.push(i as u64);
        }
    }
    primes
}

// Segmented sieve to list primes in [lo, hi]
pub fn segmented_primes_in_range(lo: u64, hi: u64, base_primes: &[u64]) -> Vec<u64> {
    if hi < 2 || hi < lo {
        return vec![];
    }
    let lo = lo.max(2);
    let len = (hi - lo + 1) as usize;
    let mut is_prime = vec![true; len];

    for &p in base_primes {
        let pp = p as u128 * p as u128;
        if pp > hi as u128 {
            break;
        }
        let mut start = if lo % p == 0 { lo } else { lo + (p - (lo % p)) };
        if start < p * p {
            start = p * p;
        }
        let mut j = start;
        while j <= hi {
            is_prime[(j - lo) as usize] = false;
            j += p;
        }
    }

    let mut primes = Vec::new();
    for i in 0..len {
        if is_prime[i] {
            primes.push(lo + i as u64);
        }
    }
    primes
}

// Compute ord_10(p) for prime p (p != 2,5).
// Returns (period, cyclicPrecision, isFullReptend).
fn decimal_period_and_flags(p: u64, base_primes: &[u64]) -> (u64, f64, bool) {
    if p == 2 || p == 5 {
        return (0, 0.0, false);
    }
    let ord = multiplicative_order_10_mod_prime(p, base_primes);
    let full = ord == p - 1;
    let cp = if p > 1 { (ord as f64) / ((p - 1) as f64) } else { 0.0 };
    (ord, cp, full)
}

// multiplicative order of 10 modulo prime p (p != 2,5).
// ord divides p-1; factor p-1 and cancel prime factors.
fn multiplicative_order_10_mod_prime(p: u64, base_primes: &[u64]) -> u64 {
    debug_assert!(p > 5 || p == 3);
    if p % 2 == 0 || p % 5 == 0 {
        return 0;
    }
    let mut ord = p - 1;
    let factors = prime_factors(ord, base_primes);
    for &(q, _) in &factors {
        // Divide out q as long as 10^(ord/q) ≡ 1 (mod p)
        while ord % q == 0 {
            let candidate = ord / q;
            if mod_pow_10(candidate, p) == 1 {
                ord = candidate;
            } else {
                break;
            }
        }
    }
    ord
}

// Factor n using provided base primes (trial division); any remaining >1 is prime.
fn prime_factors(mut n: u64, base_primes: &[u64]) -> Vec<(u64, u32)> {
    let mut out = Vec::new();
    for &p in base_primes {
        let pp = (p as u128) * (p as u128);
        if pp > n as u128 {
            break;
        }
        if n % p == 0 {
            let mut e: u32 = 0;
            while n % p == 0 {
                n /= p;
                e += 1;
            }
            out.push((p, e));
        }
    }
    if n > 1 {
        out.push((n, 1));
    }
    out
}

// Compute 10^exp mod m safely using u128 intermediates
fn mod_pow_10(mut exp: u64, m: u64) -> u64 {
    let mut base: u128 = 10 % m as u128;
    let mut res: u128 = 1;
    let modu: u128 = m as u128;
    while exp > 0 {
        if exp & 1 == 1 {
            res = (res * base) % modu;
        }
        base = (base * base) % modu;
        exp >>= 1;
    }
    res as u64
}

/* ---------- verification API ---------- */

pub mod checks;
pub use checks::VerifyReport;
