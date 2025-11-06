use crate::{
    decimal_period_and_flags, mod_pow_10, prime_factors, segmented_primes_in_range,
    sieve_primes_up_to,
};

#[derive(Debug)]
pub struct VerifyFailure {
    pub prime: u64,
    pub reason: &'static str,
    pub details: String,
}

#[derive(Debug)]
pub struct VerifyReport {
    pub total_primes: usize,
    pub failures: Vec<VerifyFailure>,
}

impl VerifyReport {
    pub fn ok(&self) -> bool { self.failures.is_empty() }
}

pub fn verify_range(lo: u64, hi: u64) -> VerifyReport {
    let base = sieve_primes_up_to((hi as f64).sqrt() as u64 + 1);
    let primes = segmented_primes_in_range(lo, hi, &base);

    let mut failures = Vec::new();

    for &p in &primes {
        let (period, cp, full) = decimal_period_and_flags(p, &base);

        // Special cases
        if p == 2 || p == 5 {
            if period != 0 || cp != 0.0 || full {
                failures.push(VerifyFailure {
                    prime: p,
                    reason: "special-case-2-or-5",
                    details: format!("period={}, cp={}, full={}", period, cp, full),
                });
            }
            continue;
        }

        // cp in (0,1], equality with period/(p-1)
        let expected_cp = (period as f64) / ((p - 1) as f64);
        if !(expected_cp > 0.0 && expected_cp <= 1.0) {
            failures.push(VerifyFailure {
                prime: p,
                reason: "cp-range",
                details: format!("expected_cp={} out of (0,1]", expected_cp),
            });
        }
        if (cp - expected_cp).abs() > 1e-12 {
            failures.push(VerifyFailure {
                prime: p,
                reason: "cp-mismatch",
                details: format!("cp={} expected={}", cp, expected_cp),
            });
        }

        // divisibility period | (p-1)
        if (p - 1) % period != 0 {
            failures.push(VerifyFailure {
                prime: p,
                reason: "period-not-dividing",
                details: format!("period={} not | p-1={}", period, p - 1),
            });
        }

        // group property: 10^period ≡ 1 (mod p)
        if mod_pow_10(period, p) != 1 {
            failures.push(VerifyFailure {
                prime: p,
                reason: "modpow-not-one",
                details: format!("10^{} mod {} != 1", period, p),
            });
        }

        // minimality: no proper factor of period yields 1
        let factors = prime_factors(period, &base);
        for &(q, _) in &factors {
            let cand = period / q;
            if cand > 0 && period % q == 0 {
                if mod_pow_10(cand, p) == 1 {
                    failures.push(VerifyFailure {
                        prime: p,
                        reason: "order-not-minimal",
                        details: format!("10^{} ≡ 1 (mod {}), period={}", cand, p, period),
                    });
                    break;
                }
            }
        }

        // full reptend flag
        if full != (period == p - 1) {
            failures.push(VerifyFailure {
                prime: p,
                reason: "fullreptend-flag",
                details: format!("full={} but period={} p-1={}", full, period, p - 1),
            });
        }
    }

    VerifyReport { total_primes: primes.len(), failures }
}
