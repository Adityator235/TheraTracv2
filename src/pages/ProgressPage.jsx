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
  const faceSessions = sessions.filter((s) => s.mode === 'face');
  const [shareCopied, setShareCopied] = useState(false);

  async function shareProgress() {
    const lines = sessions.map((s) => {
      const date = format_date(s.date);
      if (s.mode === 'hand') {
        return `${date} | hand | R:${s.rightReps} L:${s.leftReps}`;
       }
      return `${date} | face | Sym:${s.symmetryScore}% Smile:${s.smileScore}%`;
     });
    const text = 'TheraTrac Progress\n' + lines.join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'TheraTrac Progress', text });
        return;
       } catch {
        // user cancelled, fall through to clipboard
       }
     }
    try {
      await navigator.clipboard.writeText(text);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
     } catch {
      console.error('Failed to copy progress');
     }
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
        <h1 className="text-3xl font-bold text-teal-700 mb-4">Progress History</h1>
        <p className="text-slate-600 text-center">
          No sessions yet. Complete a therapy session to see your progress here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 pb-24 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-teal-700">Progress History</h1>
        <button
         onClick={shareProgress}
         className="px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          {shareCopied ? 'Copied!' : 'Share'}
        </button>
      </div>

      {/* Session list */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Sessions ({sessions.length})</h2>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {[...sessions].reverse().map((s, i) => (
            <div key={i} className="flex items-center justify-between text-sm border-b border-slate-100 pb-2 last:border-0">
              <span className="text-slate-600">{format_date(s.date)}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                s.mode === 'hand'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-purple-100 text-purple-700'
              }`}>
                {s.mode}
              </span>
              {s.mode === 'hand' && (
                <span className="text-slate-700">
                  R: {s.rightReps} · L: {s.leftReps}
                </span>
              )}
              {s.mode === 'face' && (
                <span className="text-slate-700">
                  Sym: {s.symmetryScore}% · Smile: {s.smileScore}%
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hand reps chart */}
      {handSessions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Hand Reps Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={handSessions.map((s) => ({
              date: format_date(s.date),
              right: s.rightReps,
              left: s.leftReps,
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="right" stroke="#3b82f6" name="Right" strokeWidth={2} />
              <Line type="monotone" dataKey="left" stroke="#8b5cf6" name="Left" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Face scores chart */}
      {faceSessions.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Face Scores Over Time</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={faceSessions.map((s) => ({
              date: format_date(s.date),
              symmetry: s.symmetryScore,
              smile: s.smileScore,
            }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="symmetry" stroke="#22c55e" name="Symmetry" strokeWidth={2} />
              <Line type="monotone" dataKey="smile" stroke="#f59e0b" name="Smile" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default ProgressPage;
