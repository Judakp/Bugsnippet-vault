const WISDOM_PHRASES = [
  "Errors are lessons in disguise",
  "Debug with intention, not frustration",
  "Every bug fixed is progress made",
  "The best code is tested code",
  "Stack traces tell stories, listen to them",
  "Bugs are features you haven't fixed yet",
  "Your error message is your first clue",
  "Yesterday's bug, today's wisdom",
  "Errors don't lie—they're honest feedback",
  "You are the best debugger you know"
];

function getRandomPhrase() {
  return WISDOM_PHRASES[Math.floor(Math.random() * WISDOM_PHRASES.length)];
}

function crypticText(text) {
  const chars = text.split('');
  const cryptic = chars.map((char, idx) => {
    if (idx % 3 === 0 && char !== ' ') return '◆';
    if (char === ' ') return ' ';
    return char;
  }).join('');
  return cryptic;
}

export default function BugCard({ bug, showWisdom = true, onStatusToggle, onDelete }) {
  if (!bug) return null;

  const randomPhrase = showWisdom ? getRandomPhrase() : "You are the best";
  const cryptic = crypticText(randomPhrase);
  const isClosed = bug.status === 'closed';

  const toggleStatus = () => {
    if (onStatusToggle) {
      const newStatus = bug.status === 'closed' ? 'open' : 'closed';
      onStatusToggle(bug.id, newStatus);
    }
  };

  const resolveIssue = () => {
    if (onStatusToggle && !isClosed) {
      onStatusToggle(bug.id, 'closed');
    }
  };

  const handleDelete = () => {
    if (onDelete && window.confirm('Are you sure you want to delete this bug?')) {
      onDelete(bug.id);
    }
  };

  return (
    <div className={`bug-card ${isClosed ? 'bug-card-closed' : ''}`}>
      {/* Header */}
      <div className="bug-card-header">
        <h3 className="bug-card-title">{bug?.title}</h3>
      </div>

      {/* Description */}
      <p className="bug-card-description">{bug?.description}</p>

      {/* Meta Info & Actions */}
      <div className="bug-meta">
        <span className="bug-badge">{bug?.severity || 'Normal'}</span>
        
        <button 
          onClick={toggleStatus}
          className="bug-badge-secondary bug-status-toggle"
          title={`Switch to ${isClosed ? 'open' : 'closed'}`}
        >
          {bug?.status || 'open'}
        </button>

        {!isClosed && (
          <button onClick={resolveIssue} className="bug-resolve-button">
            RESOLVE
          </button>
        )}

        <button onClick={handleDelete} className="bug-delete-button">✕</button>
      </div>

      {/* GitHub Link Section - LE NOUVEAU BOUTON STYLISÉ */}
      {bug?.githubLink && (
        <div className="bug-github-container">
          <a 
            href={bug.githubLink} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="bug-github-link-btn"
          >
            VIEW ON GITHUB ↗
          </a>
        </div>
      )}

      {/* Timestamps */}
      <div className="bug-timestamps">
        <p>Created: {bug?.createdAt ? new Date(bug.createdAt).toLocaleDateString() : 'N/A'}</p>
      </div>

      {/* Footer */}
      <div className="bug-footer">
        <p className="bug-cryptic">{cryptic}</p>
        <p className="bug-hint" title={randomPhrase}>✦ hover for clarity ✦</p>
      </div>
    </div>
  );
}