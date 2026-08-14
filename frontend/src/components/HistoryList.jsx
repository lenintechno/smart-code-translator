import "../styles/history.css";

const TYPE_LABELS = {
  translate: "Translate",
  analyze: "Analyze",
  optimize: "Optimize",
  explain: "Explain",
};

function HistoryList({ entries, onView, onDelete, selectedId }) {
  if (entries.length === 0) {
    return <div className="history-empty">No history yet</div>;
  }

  return (
    <div className="history-list">
      {entries.map((entry) => (
        <div
          key={entry._id}
          className={`history-item ${
            selectedId === entry._id ? "history-item-active" : ""
          }`}
          onClick={() => onView(entry)}
        >
          <div className="history-item-top">
            <span className={`history-type history-type-${entry.type}`}>
              {TYPE_LABELS[entry.type] || entry.type}
            </span>
            <span className="history-date">
              {new Date(entry.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="history-item-langs">
            <span className="history-lang">{entry.sourceLanguage}</span>
            {entry.targetLanguage && (
              <>
                <span className="history-arrow">→</span>
                <span className="history-lang">{entry.targetLanguage}</span>
              </>
            )}
          </div>
          <div className="history-item-preview">
            {entry.inputCode ? entry.inputCode.slice(0, 90) : ""}
            {entry.inputCode && entry.inputCode.length > 90 ? "..." : ""}
          </div>
          <button
            className="history-delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(entry._id);
            }}
            title="Delete"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export default HistoryList;
