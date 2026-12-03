import React, { useMemo, useState } from "react";
import { Code2, Play, Download, RotateCcw, Heart, Terminal, GraduationCap, Sparkles, X, CheckCircle2, AlertTriangle } from "lucide-react";

const starter = `#include <iostream>
using namespace std;

int main() {
    // Welcome to Sandip C++ Studio!
    cout << "Hello, Favourite Students!" << endl;

    return 0;
}`;

const quotes = [
  "Your curiosity is your superpower. Keep asking, keep exploring, keep growing.",
  "A great programmer is not someone who never makes mistakes, but someone who learns from every error.",
  "Dream big, practise daily, and let your code speak for your dedication.",
  "Every expert was once a beginner who refused to give up. Your journey matters.",
  "The future belongs to learners who turn ideas into action. Keep building, keep shining!"
];

export default function App() {
  const [code, setCode] = useState(starter);
  const [stdin, setStdin] = useState("");
  const [output, setOutput] = useState("Your program output will appear here.");
  const [status, setStatus] = useState("Ready");
  const [busy, setBusy] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [activeTab, setActiveTab] = useState("output");

  const lineCount = useMemo(() => code.split("\\n").length, [code]);

  function downloadCode() {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sandip_cpp_program.cpp";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function compileAndRun() {
    setBusy(true);
    setStatus("Compiling…");
    setOutput("Compiling and running your C++ program…");
    setActiveTab("output");
    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, stdin })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Compilation service error");
      setOutput(data.output || (data.stderr ? "" : "(Program finished with no output.)"));
      if (data.stderr) setOutput(prev => (prev ? prev + "\\n" : "") + data.stderr);
      setStatus(data.timedOut ? "Timed out" : data.compileError ? "Compile error" : data.exitCode === 0 ? "Success" : `Exited ${data.exitCode}`);
    } catch (err) {
      setOutput(`${err.message}\\n\\nMake sure the local server is running and g++ is installed.`);
      setStatus("Unavailable");
    } finally {
      setBusy(false);
    }
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><Code2 size={23}/></div>
        <div><div className="brand-name">SANDIP <span>CPP</span> STUDIO</div><div className="brand-sub">LEARN · CODE · CREATE</div></div>
      </div>
      <nav className="nav-actions">
        <button className="about-btn" onClick={() => setShowAbout(true)}><Heart size={16}/> About Favourite Students</button>
        <div className="mentor"><div className="mentor-avatar">SS</div><div><b>Mr Sandip Singh</b><small>Faculty & Mentor</small></div></div>
      </nav>
    </header>

    <main className="main">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14}/> YOUR CLASSROOM. YOUR CODE. YOUR FUTURE.</div>
          <h1>Build something<br/><em>brilliant.</em></h1>
          <p>A focused C++ coding space for curious minds and future developers.</p>
        </div>
        <div className="hero-stat"><GraduationCap size={22}/><div><strong>Think. Practise. Improve.</strong><span>One line of code at a time.</span></div></div>
      </section>

      <section className="workspace">
        <div className="workspace-head">
          <div className="file-label"><span className="cpp-icon">C++</span><div><b>main.cpp</b><small>Source editor · {lineCount} lines</small></div></div>
          <div className="toolbar">
            <button className="quiet-btn" onClick={() => setCode(starter)}><RotateCcw size={15}/> Reset</button>
            <button className="download-btn" onClick={downloadCode}><Download size={15}/> Download .cpp</button>
            <button className="run-btn" onClick={compileAndRun} disabled={busy}><Play size={15} fill="currentColor"/>{busy ? "Running…" : "Compile & Run"}</button>
          </div>
        </div>

        <div className="editor-layout">
          <div className="editor-wrap">
            <div className="editor-top"><div className="dots"><i/><i/><i/></div><span>CPP · EDITABLE</span><span className="autosave">LOCAL EDITOR</span></div>
            <div className="code-area">
              <div className="line-numbers">{Array.from({length: lineCount}, (_, i) => <div key={i}>{i + 1}</div>)}</div>
              <textarea spellCheck="false" aria-label="C++ code editor" value={code} onChange={e => setCode(e.target.value)} />
            </div>
            <div className="editor-foot"><span><span className="green-dot"/> C++ source</span><span>UTF-8&nbsp; · &nbsp;{code.length} characters</span></div>
          </div>

          <aside className="side-panel">
            <div className="panel-title"><Terminal size={17}/> Program input <span>STDIN</span></div>
            <p className="panel-hint">Enter values here if your program uses <code>cin</code>.</p>
            <textarea className="stdin" value={stdin} onChange={e => setStdin(e.target.value)} placeholder={"Example:\\n10\\n20"} />
            <div className="tip"><Sparkles size={15}/><span><b>Quick tip</b> — Use <code>cout</code> to display output and <code>cin</code> to read input.</span></div>
          </aside>
        </div>

        <div className="output-panel">
          <div className="output-head">
            <div className="tabs"><button className={activeTab === "output" ? "selected" : ""} onClick={() => setActiveTab("output")}><Terminal size={15}/> Output</button><button className={activeTab === "help" ? "selected" : ""} onClick={() => setActiveTab("help")}>How to run</button></div>
            <div className={`status ${status === "Success" ? "ok" : status.includes("error") || status === "Unavailable" ? "bad" : ""}`}>{status === "Success" ? <CheckCircle2 size={14}/> : status === "Compile error" || status === "Unavailable" ? <AlertTriangle size={14}/> : <span className="status-dot"/>}{status}</div>
          </div>
          {activeTab === "output" ? <pre className="output">{output}</pre> : <div className="help-content"><b>Run your first program</b><ol><li>Edit the code in <code>main.cpp</code>.</li><li>Add input in the Program input box if needed.</li><li>Click <b>Compile & Run</b>.</li><li>Read the result in the Output panel.</li></ol><span>Requires Node.js and a local <code>g++</code> compiler.</span></div>}
        </div>
      </section>

      <footer><span>© {new Date().getFullYear()} Sandip C++ Studio</span><span>Made for learners, powered by <b>Mr Sandip Singh</b> <Heart size={13} fill="currentColor"/></span></footer>
    </main>

    {showAbout && <div className="modal-backdrop" onClick={() => setShowAbout(false)}>
      <section className="modal" onClick={e => e.stopPropagation()}>
        <button className="close" aria-label="Close" onClick={() => setShowAbout(false)}><X size={19}/></button>
        <div className="modal-icon"><Heart size={23} fill="currentColor"/></div>
        <div className="eyebrow centered">A NOTE FROM YOUR MENTOR</div>
        <h2>To my <em>favourite students.</em></h2>
        <p className="modal-intro">Your effort, questions, and determination make teaching meaningful. Keep believing in what you can become.</p>
        <div className="quote-list">{quotes.map((q, i) => <div className="quote" key={q}><span>0{i + 1}</span><p>“{q}”</p></div>)}</div>
        <div className="signature">With best wishes, <b>Mr Sandip Singh</b></div>
        <button className="modal-done" onClick={() => setShowAbout(false)}>Keep learning <Sparkles size={15}/></button>
      </section>
    </div>}
  </div>;
}