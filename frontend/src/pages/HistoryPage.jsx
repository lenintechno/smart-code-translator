import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import HistoryList from "../components/HistoryList.jsx";
import CodeEditor from "../components/CodeEditor.jsx";
import {
  getHistory,
  deleteHistoryItem,
  clearHistory,
} from "../services/historyService.js";
import "../styles/history.css";

const TYPE_LABELS = {
  translate: "Translate",
  analyze: "Analyze",
  optimize: "Optimize",
  explain: "Explain",
};

const PAGE_SIZE = 8;

function HistoryPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [clearing, setClearing] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHistory(currentPage, PAGE_SIZE);
      setEntries(data.entries || []);
      setTotalPages(data.totalPages || 1);
      if (data.totalPages > 0 && currentPage > data.totalPages) {
        setCurrentPage(data.totalPages);
      }
    } catch {
      toast.error("Failed to load history.");
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleView = (entry) => {
    setSelectedEntry(entry);
  };

  const handleDelete = async (id) => {
    try {
      await deleteHistoryItem(id);
      toast.success("Deleted");
      if (selectedEntry?._id === id) setSelectedEntry(null);
      fetchHistory();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all history?")) return;
    setClearing(true);
    try {
      await clearHistory();
      toast.success("History cleared");
      setEntries([]);
      setSelectedEntry(null);
      setTotalPages(1);
      setCurrentPage(1);
    } catch {
      toast.error("Failed to clear history");
    } finally {
      setClearing(false);
    }
  };

  const renderOutput = () => {
    const { type, output } = selectedEntry;
    if (type === "translate") {
      return (
        <div className="detail-output-box">
          <span className="detail-lang-badge">
            Target: {selectedEntry.targetLanguage}
          </span>
          <pre className="detail-code-block">{output?.translatedCode}</pre>
        </div>
      );
    }
    if (type === "analyze") {
      return (
        <div className="detail-output-box">
          <div className="detail-cards">
            <div className="info-card info-card-time">
              <span className="info-card-label">Time Complexity</span>
              <span className="info-card-value">
                {output?.timeComplexity || "O(?)"}
              </span>
            </div>
            <div className="info-card info-card-space">
              <span className="info-card-label">Space Complexity</span>
              <span className="info-card-value">
                {output?.spaceComplexity || "O(?)"}
              </span>
            </div>
          </div>
          {output?.explanation && (
            <p className="detail-text">{output.explanation}</p>
          )}
        </div>
      );
    }
    if (type === "optimize") {
      return (
        <div className="detail-output-box">
          <span className="detail-lang-badge">Optimized Code</span>
          <pre className="detail-code-block">{output?.optimizedCode}</pre>
          {output?.suggestions && (
            <p className="detail-text">{output.suggestions}</p>
          )}
        </div>
      );
    }
    if (type === "explain") {
      return (
        <div className="detail-output-box">
          <span className="detail-lang-badge">Explanation</span>
          <p className="detail-text">{output?.explanation}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="history-page">
      <div className="history-sidebar">
        <div className="history-header">
          <h2>History</h2>
          <button
            className="history-clear"
            onClick={handleClearAll}
            disabled={clearing || entries.length === 0}
          >
            {clearing ? "Clearing..." : "Clear all"}
          </button>
        </div>
        <div className="history-list-wrap">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading...</p>
            </div>
          ) : (
            <HistoryList
              entries={entries}
              onView={handleView}
              onDelete={handleDelete}
              selectedId={selectedEntry?._id}
            />
          )}
        </div>
        {totalPages > 1 && (
          <div className="history-pagination">
            <button
              className="page-btn"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`page-btn ${p === currentPage ? "page-btn-active" : ""}`}
                onClick={() => setCurrentPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              className="page-btn"
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="history-detail">
        {selectedEntry ? (
          <>
            <div className="detail-header">
              <div>
                <span className={`history-type history-type-${selectedEntry.type}`}>
                  {TYPE_LABELS[selectedEntry.type] || selectedEntry.type}
                </span>
                <span className="detail-date">
                  {new Date(selectedEntry.createdAt).toLocaleString()}
                </span>
              </div>
              <button className="detail-close" onClick={() => setSelectedEntry(null)}>
                Close ✕
              </button>
            </div>

            <div className="detail-section">
              <h3>Input Code ({selectedEntry.sourceLanguage})</h3>
              <div className="detail-editor">
                <CodeEditor
                  code={selectedEntry.inputCode || ""}
                  onChange={() => {}}
                  language={selectedEntry.sourceLanguage}
                  readOnly
                />
              </div>
            </div>

            <div className="detail-section">
              <h3>Output</h3>
              {renderOutput()}
            </div>
          </>
        ) : (
          <div className="detail-empty">
            <span className="detail-empty-icon">📜</span>
            <p>Select a history entry to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HistoryPage;
