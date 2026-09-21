import React, { useState } from 'react';
import DemoBanner from './components/DemoBanner';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Predictor from './pages/Predictor';
import TomorrowPlanner from './pages/TomorrowPlanner';
import WasteAnalysis from './pages/WasteAnalysis';
import HistoricalData from './pages/HistoricalData';
import AIAssistant from './pages/AIAssistant';
import WeeklyReport from './pages/WeeklyReport';
import RecommendationHistory from './pages/RecommendationHistory';
import ResponsibleAI from './pages/ResponsibleAI';
import AboutProject from './pages/AboutProject';

export default function App() {
  const [currentUser, setCurrentUser] = useState({
    name: "Alex Morgan",
    role: "College Canteen Manager",
    email: "manager@collegecanteen.edu"
  });

  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  const handleResetSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard key={refreshKey} setCurrentPage={setCurrentPage} />;
      case 'predictor':
        return <Predictor key={refreshKey} setCurrentPage={setCurrentPage} />;
      case 'tomorrow':
        return <TomorrowPlanner key={refreshKey} />;
      case 'waste-analysis':
        return <WasteAnalysis key={refreshKey} />;
      case 'historical-data':
        return <HistoricalData key={refreshKey} />;
      case 'assistant':
        return <AIAssistant key={refreshKey} />;
      case 'weekly-report':
        return <WeeklyReport key={refreshKey} />;
      case 'history':
        return <RecommendationHistory key={refreshKey} />;
      case 'responsible-ai':
        return <ResponsibleAI key={refreshKey} />;
      case 'about':
        return <AboutProject key={refreshKey} />;
      default:
        return <Dashboard key={refreshKey} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Demo Mode Banner */}
      <DemoBanner onResetSuccess={handleResetSuccess} />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          currentUser={currentUser}
          onLogout={handleLogout}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        {/* Main Content Area */}
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          <Navbar
            setMobileOpen={setMobileOpen}
            setCurrentPage={setCurrentPage}
            currentUser={currentUser}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {renderPage()}
          </main>
        </div>
      </div>
    </div>
  );
}
