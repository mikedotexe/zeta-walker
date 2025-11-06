#!/usr/bin/env node
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

function run(cmd, args, opts={}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: "inherit", shell: process.platform === "win32", ...opts });
    p.on("close", code => code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`)));
  });
}

function parseArgs(argv){
  const out = { start: 3, end: 200000, validate: false };
  for (let i=2;i<argv.length;i++){
    const a = argv[i];
    if (a === "--start") out.start = parseInt(argv[++i]);
    else if (a === "--end") out.end = parseInt(argv[++i]);
    else if (a === "--validate") out.validate = true;
  }
  return out;
}

(async function main(){
  const { start, end, validate } = parseArgs(process.argv);

  fs.mkdirSync("data", { recursive: true });
  fs.mkdirSync("results/statistical-analysis", { recursive: true });

  console.log("==> Building Rust generator");
  await run("cargo", ["build", "--release"], { cwd: "rust-core" });

  const bin = process.platform === "win32"
    ? path.join("rust-core","target","release","zeta-walker.exe")
    : path.join("rust-core","target","release","zeta-walker");

  console.log(`==> Generating data [${start}, ${end}]`);
  await run(bin, [
    "--start", String(start),
    "--end", String(end),
    "--json", "data/correlation-data.json",
    "--csv",  "data/correlation-data.csv"
  ]);

  console.log("==> Running statistical analysis");
  if (validate) process.env.ZETA_VALIDATE = "1";
  await run(process.execPath, ["src/run-statistical-analysis.js", "data/correlation-data.csv", "results/statistical-analysis/results.json"]);

  console.log("==> Done. See results/statistical-analysis/results.json and results/summary.md");
})().catch(err => {
  console.error(err);
  process.exit(1);
});
