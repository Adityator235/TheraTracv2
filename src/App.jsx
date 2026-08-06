import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import WelcomePage from './pages/WelcomePage';
import TherapyPage from './pages/TherapyPage';
import ProgressPage from './pages/ProgressPage';

// Bottom nav — shows on /therapy and /progress, not on welcome
function BottomNav() {
  const location = useLocation();

  return (
     <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex min-h-[48px]">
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
         <Route path="/" element={<WelcomePage />} />
         <Route
           path="/therapy"
           element={
             <>
               <TherapyPage />
               <BottomNav />
             </>
           }
         />
         <Route
           path="/progress"
           element={
             <>
               <ProgressPage />
               <BottomNav />
             </>
           }
         />
       </Routes>
     </BrowserRouter>
   );
}

export default App;
