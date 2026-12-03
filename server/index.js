import express from "express";
import cors from "cors";
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const PORT = process.env.PORT || 4000;
const MAX_CODE = 50_000;
const TIMEOUT_MS = 5000;

function runProcess(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { ...options, shell: false, windowsHide: true });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, TIMEOUT_MS);

    child.stdout?.on("data", chunk => stdout += chunk.toString());
    child.stderr?.on("data", chunk => stderr += chunk.toString());
    child.on("error", err => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: stderr + err.message, timedOut });
    });
    child.on("close", code => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

app.post("/api/run", async (req, res) => {
  const { code, stdin = "" } = req.body || {};
  if (typeof code !== "string" || !code.trim()) {
    return res.status(400).json({ error: "Please enter some C++ code." });
  }
  if (code.length > MAX_CODE) {
    return res.status(413).json({ error: "Code is too large (maximum 50 KB)." });
  }
  if (typeof stdin !== "string" || stdin.length > 20_000) {
    return res.status(400).json({ error: "Input is too large (maximum 20 KB)." });
  }

  let dir;
  try {
    dir = await mkdtemp(path.join(tmpdir(), "sandip-cpp-"));
    const source = path.join(dir, "main.cpp");
    const executable = path.join(dir, process.platform === "win32" ? "program.exe" : "program");
    await writeFile(source, code, "utf8");

    const compile = await runProcess("g++", [source, "-std=c++17", "-O0", "-o", executable]);
    if (compile.code !== 0) {
      return res.json({
        output: "",
        stderr: compile.stderr || "Compilation failed.",
        compileError: true,
        timedOut: compile.timedOut,
        exitCode: compile.code
      });
    }

    const run = await new Promise(resolve => {
      const child = spawn(executable, [], { shell: false, cwd: dir, windowsHide: true });
      let stdout = "";
      let stderr = "";
      let timedOut = false;
      const timer = setTimeout(() => { timedOut = true; child.kill(); }, TIMEOUT_MS);
      child.stdout.on("data", chunk => stdout += chunk.toString());
      child.stderr.on("data", chunk => stderr += chunk.toString());
      child.stdin.on("error", () => {});
      child.on("error", err => {
        clearTimeout(timer);
        resolve({ code: -1, stdout, stderr: stderr + err.message, timedOut });
      });
      child.on("close", code => {
        clearTimeout(timer);
        resolve({ code, stdout, stderr, timedOut });
      });
      if (stdin) child.stdin.write(stdin);
      child.stdin.end();
    });

    res.json({
      output: run.stdout,
      stderr: run.stderr,
      compileError: false,
      timedOut: run.timedOut,
      exitCode: run.code
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
});

app.listen(PORT, () => {
  console.log(`Sandip C++ Studio API running at http://localhost:${PORT}`);
});