import { useState } from "react";
import toast from "react-hot-toast";
import CodeEditor from "../components/CodeEditor.jsx";
import OutputPanel from "../components/OutputPanel.jsx";
import LanguageSelector from "../components/LanguageSelector.jsx";
import { STARTER_CODE } from "../constants/languages.js";
import {
  translateCode,
  analyzeComplexity,
  optimizeCode,
  explainCode,
} from "../services/codeService.js";
import "../styles/home.css";

const ACTIONS = ["translate", "analyze", "optimize", "explain"];

const ACTION_LABELS = {
  translate: "Translate",
  analyze: "Analyze",
  optimize: "Optimize",
  explain: "Explain",
};

function HomePage() {
  const [code, setCode] = useState(STARTER_CODE.python);
  const [sourceLanguage, setSourceLanguage] = useState("python");
  const [targetLanguage, setTargetLanguage] = useState("java");
  const [activeAction, setActiveAction] = useState("translate");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSourceChange = (langId) => {
    setSourceLanguage(langId);
    if (STARTER_CODE[langId]) setCode(STARTER_CODE[langId]);
    setResult(null);
  };

  const handleSwap = () => {
    if (activeAction !== "translate") return;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    if (result?.translatedCode) {
      setCode(result.translatedCode);
      setResult(null);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    let text = "";
    if (activeAction === "translate") text = result.translatedCode || "";
    else if (activeAction === "optimize") text = result.optimizedCode || "";
    else if (activeAction === "explain") text = result.explanation || "";
    else if (activeAction === "analyze")
      text = `Time: ${result.timeComplexity}\nSpace: ${result.spaceComplexity}\n\n${result.explanation || ""}`;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard.");
    }
  };

  const handleRun = async () => {
    if (!code.trim()) return toast.error("Please write some code first.");
    if (!sourceLanguage) return toast.error("Select a source language.");
    if (activeAction === "translate" && !targetLanguage)
      return toast.error("Select a target language.");
    setLoading(true);
    setResult(null);
    try {
      const fns = {
        translate: () => translateCode(code, sourceLanguage, targetLanguage),
        analyze: () => analyzeComplexity(code, sourceLanguage),
        optimize: () => optimizeCode(code, sourceLanguage),
        explain: () => explainCode(code, sourceLanguage),
      };
      const data = await fns[activeAction]();
      setResult(data);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Operation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      <div className="toolbar">
        <div className="action-tabs">
          {ACTIONS.map((a) => (
            <button
              key={a}
              className={`action-tab ${activeAction === a ? "active" : ""}`}
              onClick={() => {
                setActiveAction(a);
                setResult(null);
              }}
            >
              {ACTION_LABELS[a]}
            </button>
          ))}
        </div>
        <button className="run-btn" onClick={handleRun} disabled={loading}>
          {loading ? "Running..." : "▶ Run"}
        </button>
      </div>

      <div className="workspace">
        <div className="panel panel-source">
          <div className="panel-header">
            <span className="panel-title">Source Code</span>
            <LanguageSelector
              value={sourceLanguage}
              onChange={handleSourceChange}
            />
          </div>
          <div className="panel-body">
            <CodeEditor code={code} onChange={setCode} language={sourceLanguage} />
          </div>
        </div>

        <div className="swap-zone">
          {activeAction === "translate" ? (
            <button className="swap-btn" onClick={handleSwap} title="Swap languages">
              ⇄
            </button>
          ) : (
            <span className="swap-arrow">→</span>
          )}
        </div>

        <div className="panel panel-output">
          <div className="panel-header">
            <span className="panel-title">
              {activeAction === "translate" ? "Translated Code" : "Output"}
            </span>
            {activeAction === "translate" ? (
              <LanguageSelector
                value={targetLanguage}
                onChange={setTargetLanguage}
              />
            ) : (
              <span className="action-badge">{ACTION_LABELS[activeAction]}</span>
            )}
          </div>
          <div className="panel-body">
            {loading ? (
              <div className="loading-state">
                <div className="spinner" />
                <p>Asking Gemini...</p>
              </div>
            ) : (
              <>
                <OutputPanel
                  result={result}
                  action={activeAction}
                  targetLanguage={
                    activeAction === "translate" ? targetLanguage : sourceLanguage
                  }
                />
                {result && (
                  <button className="copy-btn" onClick={handleCopy}>
                    {copied ? "✓ Copied!" : "Copy"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
