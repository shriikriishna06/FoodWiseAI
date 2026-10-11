import React, { useState } from 'react';
import DemoBanner from './components/DemoBanner';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Dashboard from './pages/Dashboard';
import Predictor from './pages/Predictor';
import WasteAnalysis from './pages/WasteAnalysis';
import HistoricalData from './pages/HistoricalData';
import WeeklyReport from './pages/WeeklyReport';

export default function App() {
  const currentUser = {
    name: "Canteen Manager",
    role: "Manager"
  };

  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'predictor':
        return <Predictor />;
      case 'waste-analysis':
        return <WasteAnalysis />;
      case 'historical-data':
        return <HistoricalData />;
      case 'weekly-report':
        return <WeeklyReport />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Demo Mode Banner */}
      <DemoBanner />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          currentUser={currentUser}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />

        {/* Main Content Area */}
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
          <Navbar
            setMobileOpen={setMobileOpen}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {renderPage()}
          </main>
        </div>
      </div>
    </div>
  );
}
