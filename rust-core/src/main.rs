use std::fs::File;
use std::io::{self, Write};
use std::path::PathBuf;

use anyhow::Result;
use clap::Parser;
use csv::WriterBuilder;
use serde_json::to_writer_pretty;

use zeta_walker::{generate_correlation_data, checks::verify_range};

#[derive(Parser, Debug)]
#[command(name = "zeta-walker", author, version, about = "Generate prime correlation data")]
struct Args {
    #[arg(long, default_value_t = 3)]
    start: u64,

    #[arg(long, default_value_t = 200_000)]
    end: u64,

    /// Output JSON path (optional). If omitted, JSON prints to stdout.
    #[arg(long)]
    json: Option<PathBuf>,

    /// Output CSV path (optional)
    #[arg(long)]
    csv: Option<PathBuf>,

    /// Verify mathematical invariants over [start,end] after generation
    #[arg(long, default_value_t = false)]
    verify: bool,
}

fn main() -> Result<()> {
    let args = Args::parse();
    if args.end < args.start {
        anyhow::bail!("end must be >= start");
    }

    if let Some(csvp) = &args.csv {
        if let Some(parent) = csvp.parent() { std::fs::create_dir_all(parent)?; }
    }
    if let Some(jsonp) = &args.json {
        if let Some(parent) = jsonp.parent() { std::fs::create_dir_all(parent)?; }
    }

    let data = generate_correlation_data(args.start, args.end);

    match &args.json {
        Some(path) => {
            let f = File::create(path)?;
            to_writer_pretty(f, &data)?;
            println!("wrote JSON -> {}", path.display());
        }
        None => {
            let mut buf = Vec::new();
            serde_json::to_writer_pretty(&mut buf, &data)?;
            io::stdout().write_all(&buf)?;
            io::stdout().write_all(b"\n")?;
        }
    }

    if let Some(path) = &args.csv {
        let mut wtr = WriterBuilder::new().from_path(path)?;
        wtr.write_record([
            "prime","gap","state","period","cyclicPrecision","isFullReptend",
        ])?;
        for r in &data {
            let gap_str = r.gap.map(|g| g.to_string()).unwrap_or_default();
            wtr.write_record([
                r.prime.to_string(),
                gap_str,
                r.state.clone(),
                r.period.to_string(),
                format!("{}", r.cyclicPrecision),
                r.isFullReptend.to_string(),
            ])?;
        }
        wtr.flush()?;
        println!("wrote CSV  -> {}", path.display());
    }

    if args.verify {
        let rep = verify_range(args.start, args.end);
        if rep.ok() {
            println!("verify: OK (checked {} primes)", rep.total_primes);
        } else {
            eprintln!("verify: FAIL ({} / {} violations)", rep.failures.len(), rep.total_primes);
            for f in rep.failures.iter().take(20) {
                eprintln!("  p={}  {:<22}  {}", f.prime, f.reason, f.details);
            }
            anyhow::bail!("verification failures detected");
        }
    }

    Ok(())
}
