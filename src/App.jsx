import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom';
import WelcomePage from './pages/WelcomePage';
import TherapyPage from './pages/TherapyPage';
import ProgressPage from './pages/ProgressPage';

function TopNav() {
  const location = useLocation();
  const showLogo = location.pathname !== '/';

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-slate-200 flex items-center z-50 pt-12 md:pt-4">
      {showLogo && (
        <Link to="/" className="ml-3">
          <img src="/theratrac-logo.png" alt="TheraTrac" className="h-8 w-auto" />
        </Link>
      )}
      <div className="flex-1"></div>
      <Link
        to="/therapy"
        className={`flex-1 text-center py-3 text-sm font-medium transition-colors ${
          location.pathname === '/therapy'
            ? 'text-blue-600 border-b-2 border-blue-600'
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        Therapy
      </Link>
      <Link
        to="/progress"
        className={`flex-1 text-center py-3 text-sm font-medium transition-colors ${
          location.pathname === '/progress'
            ? 'text-blue-600 border-b-2 border-blue-600'
            : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        Progress
      </Link>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <WelcomePage />
              <TopNav />
            </>
          }
        />
        <Route
          path="/therapy"
          element={
            <>
              <TherapyPage />
              <TopNav />
            </>
          }
        />
        <Route
          path="/progress"
          element={
            <>
              <ProgressPage />
              <TopNav />
            </>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
