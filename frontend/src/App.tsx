import { useEffect, useRef, useState } from "react";
import { loadEngine, type PwshEngine } from "./engine";

type Status = "loading" | "ready" | "running" | "error";

export default function App() {
  const [status, setStatus] = useState<Status>("loading");
  const [statusText, setStatusText] = useState("エンジン読み込み中...");
  const [code, setCode] = useState("$PSVersionTable");
  const [output, setOutput] = useState("");
  const engineRef = useRef<PwshEngine | null>(null);

  useEffect(() => {
    const startedAt = performance.now();
    loadEngine()
      .then((engine) => {
        engineRef.current = engine;
        setStatus("ready");
        setStatusText(
          `pwsh-engine ${engine.version} ready in ${Math.round(performance.now() - startedAt)} ms`,
        );
      })
      .catch((e) => {
        setStatus("error");
        setStatusText(`エンジン読み込み失敗: ${e}`);
      });
  }, []);

  const run = () => {
    const engine = engineRef.current;
    if (!engine) return;
    setStatus("running");
    // Synchronous execution; let the UI paint before blocking.
    setTimeout(() => {
      const t0 = performance.now();
      try {
        const result = engine.execute(code);
        setOutput(
          result.output +
            (result.warnings ? `\n[warning]\n${result.warnings}` : "") +
            (result.errors ? `\n[error]\n${result.errors}` : "") +
            `\n-- ${Math.round(performance.now() - t0)} ms, hadErrors=${result.hadErrors}`,
        );
      } catch (e) {
        setOutput(`JS exception: ${e}`);
      }
      setStatus("ready");
    }, 0);
  };

  const reset = () => {
    engineRef.current?.reset();
    setOutput("(runspace reset)");
  };

  return (
    <main>
      <h1>Pwsh Web IDE（仮）</h1>
      <p>{statusText}</p>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={6}
        spellCheck={false}
      />
      <div>
        <button onClick={run} disabled={status !== "ready"}>
          Run
        </button>
        <button onClick={reset} disabled={status !== "ready"}>
          Reset
        </button>
      </div>
      <pre>{output}</pre>
    </main>
  );
}
