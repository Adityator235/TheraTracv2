import { useState } from 'react';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

function ProgressPage() {
  const [sessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('theratrac_sessions') || '[]');
    } catch (e) {
      console.error('Failed to load sessions:', e);
      return [];
    }
  });
  const handSessions = sessions.filter((s) => s.mode === 'hand');
  const [shareCopied, setShareCopied] = useState(false);
  const [range, setRange] = useState('all');
  const [showShareMenu, setShowShareMenu] = useState(false);

  function filterByRange(sessions) {
    return sessions.filter((s) => {
      const d = new Date(s.date);
      const now = new Date();
      if (range === 'today')
        return d.toDateString() === now.toDateString();
      if (range === 'week') return now - d < 7 * 24 * 60 * 60 * 1000;
      if (range === 'month') return now - d < 30 * 24 * 60 * 60 * 1000;
      return true;
    });
  }

  async function shareProgress() {
    setShowShareMenu(true);
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      console.error('Failed to copy progress');
    }
  }

  function toCSV(sessions) {
    const header = 'Date,Right Reps,Left Reps';
    const rows = sessions.map((s) => {
      const d = new Date(s.date);
      const dateStr = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      return `${dateStr},${s.rightReps},${s.leftReps}`;
    });
    return [header, ...rows].join('\n');
  }

  function getShareLabel(r) {
    if (r === 'today') return 'Today';
    if (r === 'week') return 'This Week';
    if (r === 'month') return 'This Month';
    return 'All';
  }

  async function handleShare(rangeOption) {
    const filtered = filterByRange(handSessions);
    const csv = toCSV(filtered);
    const title = `TheraTrac Progress - ${getShareLabel(rangeOption)}`;

    if (navigator.share) {
      try {
        const blob = new Blob([csv], { type: 'text/csv' });
        const file = new File([blob], 'theratrac-progress.csv', { type: 'text/csv' });
        await navigator.share({ title, text: csv, files: [file] });
      } catch {
        // user cancelled or share failed, fall through to clipboard
      }
    }
    await copyToClipboard(csv);
    setShowShareMenu(false);
  }

  function format_date(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (sessions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
        <h1 className="text-3xl font-bold text-teal-700 mb-4">
          Progress History
        </h1>
        <p className="text-slate-600 text-center">
          No sessions yet. Complete a therapy session to see your progress here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 pt-16 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-teal-700">Progress History</h1>
        <button
          onClick={shareProgress}
          className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium relative"
        >
          {shareCopied ? 'Copied!' : 'Share'}
        </button>
        {showShareMenu && (
          <div className="absolute top-16 right-4 bg-white border border-slate-200 rounded-lg shadow-lg z-50 p-2 min-w-[160px]">
            <p className="px-3 py-1 text-xs text-slate-400 font-medium">Share range:</p>
            {['today', 'week', 'month', 'all'].map((r) => (
              <button
                key={r}
                onClick={() => handleShare(r)}
                className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded"
              >
                {getShareLabel(r)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Date range filter */}
      <div className="flex gap-2 mb-6">
        {['today', 'week', 'month', 'all'].map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`px-3 py-1 rounded-lg text-sm font-medium ${
              range === r
                ? 'bg-teal-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {r === 'today' ? 'Today' : r === 'week' ? 'This Week' : r === 'month' ? 'This Month' : 'All'}
          </button>
        ))}
      </div>

      {/* Session list */}
      <div className="bg-white p-4 mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">
          Sessions ({filterByRange(handSessions).length})
        </h2>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-4">
          {[...filterByRange(handSessions)].reverse().map((s, i) => (
            <div
              key={i}
              className="flex items-center justify-between text-sm py-2"
            >
              <span className="text-slate-600">{format_date(s.date)}</span>
              <span className="text-slate-700">
                R: {s.rightReps} / L: {s.leftReps}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hand reps chart */}
      {filterByRange(handSessions).length > 0 && (
        <div className="bg-white p-4 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">
            Hand Reps Over Time
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={filterByRange(handSessions).map((s) => ({
                date: format_date(s.date),
                right: s.rightReps,
                left: s.leftReps,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="right"
                stroke="#3b82f6"
                name="Right"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="left"
                stroke="#8b5cf6"
                name="Left"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default ProgressPage;
