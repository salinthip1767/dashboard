import React, { useEffect, useState, useMemo } from 'react';
import { fetchPrintData, processData, getYearFromDate, exportToCSV } from './services/dataService';
// Removed static import of aiService to reduce initial bundle size
import { AggregatedData, PrintRecord } from './types';
import StatCard from './components/StatCard';
import DashboardCharts from './components/DashboardCharts';
import FilterBar from './components/FilterBar';
import ImpactSection from './components/ImpactSection';
import EfficiencyTable from './components/EfficiencyTable';
import AIInsightsModal from './components/AIInsightsModal';
import { Leaf, FileText, Printer, TrendingUp, RefreshCw, AlertCircle, Download, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<PrintRecord[]>([]);
  const [data, setData] = useState<AggregatedData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // AI Modal States
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<string>('');
  const [isAILoading, setIsAILoading] = useState(false);

  // Filter States
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await fetchPrintData();
      setRawData(records);
      // The useEffect below will handle processing
      setLastUpdated(new Date());
    } catch (err) {
      setError("Failed to load data from Google Sheets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter Logic with useMemo to expose filtered data for export
  const filteredData = useMemo(() => {
    if (rawData.length === 0) return [];
    
    let filtered = rawData;

    if (selectedYear !== 'All') {
      filtered = filtered.filter(r => getYearFromDate(r.date) === selectedYear);
    }

    if (selectedDept !== 'All') {
      filtered = filtered.filter(r => r.department === selectedDept);
    }
    return filtered;
  }, [rawData, selectedYear, selectedDept]);

  // Process data whenever the filtered list changes
  useEffect(() => {
    if (rawData.length === 0) return;
    const aggregated = processData(filteredData);
    setData(aggregated);
  }, [filteredData, rawData.length]);

  const handleClearFilters = () => {
    setSelectedYear('All');
    setSelectedDept('All');
  };

  const handleExport = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    exportToCSV(filteredData, `ecoprint-data-${timestamp}.csv`);
  };

  const handleAIAnalysis = async () => {
    if (!data) return;
    setIsAIModalOpen(true);
    
    // Only generate if we haven't already or if we want a fresh analysis per click
    setIsAILoading(true);
    try {
      // Dynamic import for code splitting
      const { generateDashboardInsights } = await import('./services/aiService');
      const insights = await generateDashboardInsights(data);
      setAiInsights(insights);
    } catch (e) {
      console.error("Failed to load AI service", e);
      setAiInsights("Failed to load AI analysis service.");
    } finally {
      setIsAILoading(false);
    }
  };

  // Extract unique options for filters
  const filterOptions = useMemo(() => {
    const years = Array.from(new Set(rawData.map(r => getYearFromDate(r.date)))).filter(y => y !== 'Unknown').sort().reverse();
    const depts = Array.from(new Set(rawData.map(r => r.department).filter(d => d && d.trim() !== ''))).sort();
    return { years, depts };
  }, [rawData]);

  const efficiency = data && data.totalRequests > 0
    ? Math.round((data.pieData.find(d => d.name.includes('2 Page'))?.value || 0) / data.totalRequests * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 font-sans">
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-eco-50/80 to-transparent pointer-events-none"></div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-eco-400 to-eco-600 p-2.5 rounded-xl shadow-lg shadow-eco-500/20">
              <Leaf className="text-white h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight leading-none">EcoPrint</h1>
              <span className="text-xs font-semibold text-eco-600 uppercase tracking-wider">Analytics Dashboard</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {lastUpdated && (
               <div className="hidden md:flex flex-col items-end text-xs text-gray-500 mr-2">
                <span className="font-medium">Data Source: Google Sheets</span>
                <span>Last Updated: {lastUpdated.toLocaleTimeString()}</span>
               </div>
            )}
            
            {/* AI Analysis Button */}
            <button 
              onClick={handleAIAnalysis}
              disabled={loading || !data}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-md shadow-indigo-200 transition-all hover:shadow-lg transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              title="AI Insights"
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-bold">AI Analysis</span>
            </button>
            
            {/* Mobile AI Button (Icon only) */}
            <button 
              onClick={handleAIAnalysis}
              disabled={loading || !data}
              className="sm:hidden p-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-200"
            >
              <Sparkles className="h-5 w-5" />
            </button>

            <button 
              onClick={handleExport}
              disabled={loading || filteredData.length === 0}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-eco-600 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-eco-500 disabled:opacity-50 disabled:cursor-not-allowed group relative"
              title="Export CSV"
            >
              <Download className="h-5 w-5" />
              {/* Tooltip for desktop */}
              <span className="absolute hidden group-hover:block w-auto p-2 min-w-max left-1/2 -translate-x-1/2 top-full mt-2 z-10 origin-top scale-0 transition-all duration-200 group-hover:scale-100 rounded-md shadow-md text-xs font-bold text-white bg-gray-800">
                Export CSV
              </span>
            </button>

            <button 
              onClick={loadData}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-eco-600 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-eco-500"
              title="Refresh Data"
            >
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        
        {error && (
          <div className="mb-6 bg-red-50 border border-red-100 p-4 rounded-xl flex items-center animate-fade-in-down">
            <div className="bg-red-100 p-2 rounded-full mr-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-red-800">Data Connection Error</h3>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        {/* Filter Section */}
        {!loading && rawData.length > 0 && (
          <FilterBar 
            years={filterOptions.years}
            departments={filterOptions.depts}
            selectedYear={selectedYear}
            selectedDept={selectedDept}
            onYearChange={setSelectedYear}
            onDeptChange={setSelectedDept}
            onClearFilters={handleClearFilters}
          />
        )}

        {loading && !data && (
           <div className="flex flex-col items-center justify-center h-96">
             <div className="relative">
               <div className="w-16 h-16 border-4 border-eco-200 border-t-eco-500 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <Leaf className="w-6 h-6 text-eco-500 opacity-50" />
               </div>
             </div>
             <p className="mt-4 text-gray-500 font-medium animate-pulse">Calculating environmental impact...</p>
           </div>
        )}

        {!loading && data && (
          <div className="space-y-8 animate-fade-in-up">
            
            {/* Impact Section */}
            <ImpactSection impact={data.impact} />

            {/* Basic Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="Total Sheets" 
                value={data.totalSheets.toLocaleString()} 
                icon={FileText} 
                colorClass="text-emerald-600 bg-emerald-100"
                description="Total paper consumption"
              />
              <StatCard 
                title="Print Jobs" 
                value={data.totalRequests.toLocaleString()} 
                icon={Printer} 
                colorClass="text-blue-600 bg-blue-100"
                description="Total requests made"
              />
              <StatCard 
                title="Avg. Sheets / Job" 
                value={(data.totalRequests > 0 ? (data.totalSheets / data.totalRequests).toFixed(1) : 0)} 
                icon={TrendingUp} 
                colorClass="text-orange-600 bg-orange-100"
                description="Consumption efficiency"
              />
              <StatCard 
                title="Global Green Score" 
                value={`${efficiency}%`} 
                icon={Leaf} 
                colorClass="text-lime-600 bg-lime-100"
                description="Overall 2-sided printing rate"
              />
            </div>

            {/* Main Visualizations and Leaderboard */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2">
                 <DashboardCharts data={data} onClearFilters={handleClearFilters} />
              </div>
              <div className="xl:col-span-1">
                 <EfficiencyTable data={data.deptEfficiency} />
              </div>
            </div>
          </div>
        )}

        {/* AI Modal */}
        <AIInsightsModal 
          isOpen={isAIModalOpen} 
          onClose={() => setIsAIModalOpen(false)} 
          insights={aiInsights} 
          isLoading={isAILoading} 
        />
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 text-center">
        <div className="inline-flex items-center justify-center space-x-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
           <Leaf className="w-4 h-4 text-eco-500" />
           <p className="text-sm text-gray-500">© {new Date().getFullYear()} EcoPrint Analytics. Designed for a greener future.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;