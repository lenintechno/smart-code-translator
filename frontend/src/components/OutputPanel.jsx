import CodeEditor from "./CodeEditor.jsx";
import "../styles/output.css";

function InfoCard({ label, value, accent }) {
  return (
    <div className={`info-card ${accent ? `info-card-${accent}` : ""}`}>
      <span className="info-card-label">{label}</span>
      <span className="info-card-value">{value}</span>
    </div>
  );
}

function OutputPanel({ result, action, targetLanguage }) {
  if (!result) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">{"</>"}</span>
        <p>
          Write code, pick an action, and hit <span>Run</span>
        </p>
      </div>
    );
  }

  if (action === "translate") {
    return (
      <div className="output-editor">
        <div className="output-label">
          Translated to {targetLanguage || "target language"}
        </div>
        <CodeEditor
          code={result.translatedCode || ""}
          onChange={() => {}}
          language={targetLanguage}
          readOnly
        />
      </div>
    );
  }

  if (action === "analyze") {
    return (
      <div className="complexity-result">
        <div className="complexity-cards">
          <InfoCard
            label="Time Complexity"
            value={result.timeComplexity || "O(?)"}
            accent="time"
          />
          <InfoCard
            label="Space Complexity"
            value={result.spaceComplexity || "O(?)"}
            accent="space"
          />
        </div>
        {result.explanation && (
          <div className="complexity-explanation">
            <h4>Why?</h4>
            <p>{result.explanation}</p>
          </div>
        )}
      </div>
    );
  }

  if (action === "optimize") {
    return (
      <div className="optimize-result">
        {result.optimizedCode && (
          <div className="output-editor">
            <div className="output-label">Optimized Code</div>
            <CodeEditor
              code={result.optimizedCode}
              onChange={() => {}}
              language={targetLanguage}
              readOnly
            />
          </div>
        )}
        {result.suggestions && (
          <div className="suggestions-box">
            <h4>Suggestions</h4>
            <p>{result.suggestions}</p>
          </div>
        )}
      </div>
    );
  }

  if (action === "explain") {
    return (
      <div className="explain-result">
        <div className="output-label">Explanation</div>
        <p className="explain-text">{result.explanation || ""}</p>
      </div>
    );
  }

  return null;
}

export default OutputPanel;
