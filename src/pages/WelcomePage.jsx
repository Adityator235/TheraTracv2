import { Link } from 'react-router-dom';

function WelcomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
      <img
        src="/theratrac-logo.png"
        alt="TheraTrac logo"
        className="w-48 h-auto mb-6"
      />

      <h1 className="text-4xl font-bold text-teal-700 mb-4">TheraTrac</h1>

      <p className="text-slate-600 text-center max-w-md mb-10 leading-relaxed">
        TheraTrac helps stroke recovery patients track their hand therapy
        exercises at home. Get real-time feedback while you practice and see
        your progress over time.
      </p>

      <Link
        to="/therapy"
        className="bg-blue-600 text-white font-semibold rounded px-8 py-3 min-h-[48px] text-lg"
      >
        Get Started
      </Link>

      <p className="absolute bottom-6 text-slate-400 text-sm">
        Made by TheraTrac Team
      </p>
    </div>
  );
}

export default WelcomePage;
