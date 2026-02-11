/**
 * BugResolutionStats - Display bug resolution metrics in monochrome SVG
 */

export function CircleProgress({ resolved = 0, total = 0, size = 120, strokeWidth = 8 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = total > 0 ? (resolved / total) * 100 : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Background circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#333333"
        strokeWidth={strokeWidth}
      />

      {/* Progress circle */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#ffffff"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />

      {/* Percentage text */}
      <text
        x={size / 2}
        y={size / 2}
        textAnchor="middle"
        dy="0.3em"
        fontSize={size * 0.3}
        fill="#ffffff"
        fontWeight="bold"
      >
        {Math.round(percentage)}%
      </text>
    </svg>
  );
}

export function ProgressBar({ resolved = 0, total = 0, height = 30, width = 200 }) {
  const percentage = total > 0 ? (resolved / total) * 100 : 0;
  const numWidth = typeof width === 'string' ? parseFloat(width) : width;

  return (
    <svg width={numWidth} height={height} viewBox={`0 0 ${numWidth} ${height}`}>
      {/* Background bar */}
      <rect
        x={0}
        y={0}
        width={numWidth}
        height={height}
        fill="#1a1a1a"
        stroke="#555555"
        strokeWidth="1"
        rx="4"
      />

      {/* Progress fill */}
      <rect
        x={0}
        y={0}
        width={(percentage / 100) * numWidth}
        height={height}
        fill="#ffffff"
        rx="4"
        style={{ transition: 'width 0.5s ease' }}
      />

      {/* Percentage text */}
      <text
        x={numWidth / 2}
        y={height / 2}
        textAnchor="middle"
        dy="0.3em"
        fontSize={height * 0.6}
        fill={percentage > 50 ? '#000000' : '#ffffff'}
        fontWeight="bold"
      >
        {Math.round(percentage)}%
      </text>
    </svg>
  );
}

export function BugStats({ resolved = 0, total = 0, open = 0, inProgress = 0, closed = 0 }) {
  const percentage = total > 0 ? (resolved / total) * 100 : 0;

  return (
    <svg width="200" height="100" viewBox="0 0 200 100">
      {/* Background */}
      <rect width="200" height="100" fill="#000000" stroke="#333333" strokeWidth="1" />

      {/* Resolved count */}
      <text x="10" y="20" fontSize="12" fill="#ffffff" fontWeight="bold">
        Resolved
      </text>
      <text x="10" y="40" fontSize="24" fill="#ffffff" fontWeight="bold">
        {resolved}/{total}
      </text>

      {/* Status breakdown bars */}
      <g>
        <text x="10" y="60" fontSize="10" fill="#888888">
          Status:
        </text>

        {/* Open bar segment */}
        {open > 0 && (
          <g>
            <rect
              x="60"
              y="55"
              width={(open / total) * 80}
              height="8"
              fill="#ff6b6b"
            />
            <text x="60" y="75" fontSize="8" fill="#ff6b6b">
              Open {open}
            </text>
          </g>
        )}

        {/* In Progress bar segment */}
        {inProgress > 0 && (
          <g>
            <rect
              x={60 + (open / total) * 80}
              y="55"
              width={(inProgress / total) * 80}
              height="8"
              fill="#ffdd57"
            />
            <text x={60 + (open / total) * 80} y="75" fontSize="8" fill="#ffdd57">
              In Progress {inProgress}
            </text>
          </g>
        )}

        {/* Closed bar segment */}
        {closed > 0 && (
          <g>
            <rect
              x={60 + (open / total) * 80 + (inProgress / total) * 80}
              y="55"
              width={(closed / total) * 80}
              height="8"
              fill="#51cf66"
            />
            <text
              x={60 + (open / total) * 80 + (inProgress / total) * 80}
              y="75"
              fontSize="8"
              fill="#51cf66"
            >
              Closed {closed}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

/**
 * Main component: Resolution Stats Dashboard
 */
export default function BugResolutionStats({ bugs = [] }) {
  // Calculate stats
  const total = bugs.length;
  const resolved = bugs.filter((b) => b.status === 'closed').length;
  const open = bugs.filter((b) => b.status === 'open').length;
  const inProgress = bugs.filter((b) => b.status === 'in-progress').length;
  const closed = bugs.filter((b) => b.status === 'closed').length;

  const percentage = total > 0 ? Math.round((resolved / total) * 100) : 0;

  return (
    <div className="stats-container">
      {/* Header */}
      <h2 className="stats-header">Bug Resolution Stats</h2>

      {/* Main stats grid */}
      <div className="stats-grid">
        {/* Circle Progress */}
        <div className="stats-column-center">
          <CircleProgress resolved={resolved} total={total} size={140} />
          <p className="stats-label">Resolved</p>
        </div>

        {/* Stats cards */}
        <div className="stats-column-justify space-y-3">
          <div className="stats-card">
            <p className="stats-card-label">Total Bugs</p>
            <p className="stats-card-value">{total}</p>
          </div>
          <div className="stats-card">
            <p className="stats-card-label">Resolution Rate</p>
            <p className="stats-card-value">{percentage}%</p>
          </div>
        </div>

        {/* Status breakdown */}
        <div className="stats-column-justify space-y-2">
          <div className="stats-item">
            <span className="stats-item-open">Open</span>
            <span className="text-white font-bold">{open}</span>
          </div>
          <div className="stats-item">
            <span className="stats-item-progress">In Progress</span>
            <span className="text-white font-bold">{inProgress}</span>
          </div>
          <div className="stats-item">
            <span className="stats-item-closed">Closed</span>
            <span className="text-white font-bold">{closed}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="stats-progress-section">
        <p className="stats-progress-label">Overall Progress</p>
        <ProgressBar resolved={resolved} total={total} width={200} />
      </div>

      {/* Detailed status breakdown SVG */}
      <div className="stats-breakdown">
        <BugStats
          resolved={resolved}
          total={total}
          open={open}
          inProgress={inProgress}
          closed={closed}
        />
      </div>
    </div>
  );
}
