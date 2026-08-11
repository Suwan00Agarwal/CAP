"use client";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LiveMap = dynamic(
  () => import('@/components/LiveMap'),
  { 
    ssr: false, 
    loading: () => (
      <div className="flex flex-col items-center justify-center h-full w-full">
        <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-medium">Initializing Map Engine...</p>
      </div>
    ) 
  }
);

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [stats, setStats] = useState({
    activeIntersections: "142",
    avgWaitingTime: "18s",
    detectedVehicles: "24.5k",
    emergencyCorridors: "2"
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch live analytics data
    const fetchAnalytics = async () => {
      try {
        const resPerf = await fetch("http://localhost:8000/analytics/performance");
        const dataPerf = await resPerf.json();
        
        setStats(prev => ({
          ...prev,
          avgWaitingTime: `${dataPerf.average_waiting_time_seconds}s`,
          emergencyCorridors: dataPerf.green_corridors_activated_today.toString()
        }));
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch analytics. Make sure FastAPI backend is running.", err);
        setLoading(false);
      }
    };
    
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 5000);
    return () => clearInterval(interval);
  }, []);

  const navItems = ["Overview", "Live Map", "Signals", "Emergency", "Analytics"];

  const renderContent = () => {
    switch (activeTab) {
      case "Live Map":
        return (
          <div className="h-[80vh] w-full bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800 p-6 flex flex-col relative z-0 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-6 z-10 relative">
              <h2 className="text-xl font-bold text-white shadow-sm">Expanded Live Traffic Map</h2>
              <button 
                onClick={() => setActiveTab("Overview")} 
                className="text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md text-cyan-400 transition-colors"
              >
                &larr; Back to Overview
              </button>
            </div>
            <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center isolate">
              <LiveMap />
            </div>
          </div>
        );
      
      case "Signals":
        return (
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-white mb-6">Traffic Signals Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: "Majestic", status: "Red", timer: "12s" },
                { name: "MG Road", status: "Green", timer: "Preempted (AI Hold)" },
                { name: "Koramangala Sony World", status: "Yellow", timer: "3s" },
                { name: "Indiranagar 100ft Road", status: "Green", timer: "45s" }
              ].map((sig, idx) => (
                <div key={idx} className={`bg-slate-950 rounded-xl p-5 border ${sig.timer.includes('Preempted') ? 'border-emerald-500/50' : 'border-slate-800'} flex justify-between items-center`}>
                  <div>
                    <h3 className="text-white font-bold">{sig.name}</h3>
                    <p className={`text-sm mt-1 ${sig.timer.includes('Preempted') ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>Timer: {sig.timer}</p>
                  </div>
                  <div className={`w-5 h-5 rounded-full ${sig.status === 'Red' ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e]' : sig.status === 'Green' ? 'bg-emerald-500 shadow-[0_0_15px_#10b981]' : 'bg-amber-500 shadow-[0_0_15px_#f59e0b]'} ${sig.timer.includes('Preempted') ? 'animate-pulse' : ''}`}></div>
                </div>
              ))}
            </div>
          </div>
        );

      case "Emergency":
        return (
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-rose-500/20 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
               <span className="relative flex h-4 w-4">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500"></span>
               </span> 
               Active Priority Corridors
             </h2>
             <div className="bg-slate-950/50 rounded-xl p-6 border border-rose-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="relative z-10">
                  <h3 className="text-xl text-rose-400 font-bold mb-2">Ambulance Unit 7 (Critical)</h3>
                  <div className="grid grid-cols-2 gap-4 my-6">
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                      <p className="text-slate-500 text-sm mb-1">Current Coordinates</p>
                      <p className="text-white font-mono">12.9750, 77.6000</p>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                      <p className="text-slate-500 text-sm mb-1">Locked Target</p>
                      <p className="text-white font-bold">MG Road Intersection</p>
                    </div>
                  </div>
                  <div className="text-emerald-400 font-bold bg-emerald-500/10 px-6 py-4 rounded-xl border border-emerald-500/20 flex items-start gap-3">
                    <span className="text-xl">🤖</span>
                    <div>
                      <p className="text-emerald-300 uppercase tracking-wider text-xs mb-1">AI Action Taken</p>
                      <p>Cross-traffic held. N/S Corridor forced GREEN to ensure zero wait time.</p>
                    </div>
                  </div>
                </div>
             </div>
          </div>
        );

      case "Analytics":
        return (
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800 p-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <h2 className="text-2xl font-bold text-white mb-6">AI Predictions & Analytics</h2>
             <p className="text-slate-400">System performance and future congestion predictions via LSTM Time Series modeling.</p>
             <div className="mt-8 h-64 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center text-slate-500">
               <p className="flex items-center gap-2"><span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span> Streaming real-time model accuracy: 94.2%</p>
             </div>
          </div>
        );

      case "Overview":
      default:
        return (
          <div className="animate-in fade-in duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: "Active Intersections", value: stats.activeIntersections, trend: "+3", color: "from-blue-500 to-cyan-400" },
                { label: "Avg Waiting Time", value: stats.avgWaitingTime, trend: "-12%", color: "from-emerald-500 to-teal-400" },
                { label: "Detected Vehicles", value: stats.detectedVehicles, trend: "+1.2k", color: "from-purple-500 to-pink-400" },
                { label: "Emergency Corridors", value: stats.emergencyCorridors, trend: "Active", color: "from-rose-500 to-orange-400", isAlert: parseInt(stats.emergencyCorridors) > 0 },
              ].map((stat, idx) => (
                <div key={idx} className="relative overflow-hidden bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-colors group">
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                  <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <h3 className="text-3xl font-bold text-white">{stat.value}</h3>
                    <span className={`text-sm font-medium ${stat.isAlert ? "text-rose-400 animate-pulse" : "text-emerald-400"}`}>{stat.trend}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Map / Chart Area */}
              <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800 p-6 min-h-[500px] flex flex-col relative z-0">
                <div className="flex justify-between items-center mb-6 z-10 relative">
                  <h2 className="text-xl font-bold text-white shadow-sm">Live Traffic Map</h2>
                  <button 
                    onClick={() => setActiveTab("Live Map")}
                    className="text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-md text-cyan-400 transition-colors"
                  >
                    Expand Map &rarr;
                  </button>
                </div>
                <div className="flex-1 bg-slate-950 rounded-xl border border-slate-800 relative overflow-hidden flex items-center justify-center isolate">
                  <LiveMap />
                </div>
              </div>

              {/* Right Sidebar - Emergency & Alerts */}
              <div className="space-y-8 relative z-0">
                <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-rose-500/20 p-6 relative overflow-hidden cursor-pointer hover:border-rose-500/40 transition-colors" onClick={() => setActiveTab("Emergency")}>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                    Active Priority
                  </h2>
                  <div className="space-y-4">
                    <div className="bg-slate-950/50 rounded-xl p-4 border border-rose-500/10">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-rose-400 font-bold">Ambulance Unit 7</span>
                        <span className="text-xs text-slate-400">ETA: 45s</span>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">Approaching MG Road Intersection</p>
                      <div className="w-full bg-slate-800 rounded-full h-1.5">
                        <div className="bg-gradient-to-r from-rose-500 to-orange-400 h-1.5 rounded-full w-[75%]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl border border-slate-800 p-6">
                  <h2 className="text-xl font-bold text-white mb-4">AI Congestion Predictor</h2>
                  <div className="space-y-4">
                    {[
                      { name: "Outer Ring Road (ORR)", risk: "High", progress: "w-[85%]", color: "bg-rose-500" },
                      { name: "Hosur Road", risk: "Moderate", progress: "w-[60%]", color: "bg-amber-500" },
                      { name: "Tumkur Road", risk: "Low", progress: "w-[25%]", color: "bg-emerald-500" },
                    ].map((route, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">{route.name}</span>
                          <span className="text-slate-500">{route.risk}</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5">
                          <div className={`${route.color} h-1.5 rounded-full ${route.progress}`}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500 selection:text-white flex">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-screen w-64 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 p-6 flex flex-col gap-8 z-50">
        <div className="flex items-center gap-3 text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          <svg className="w-8 h-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          SmartTraffix
        </div>
        
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <button 
              key={item} 
              onClick={() => setActiveTab(item)}
              className={`px-4 py-3 rounded-lg transition-all duration-300 text-left ${
                activeTab === item 
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8 w-full">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-100">{activeTab === "Overview" ? "City Overview" : activeTab}</h1>
            <p className="text-slate-400 mt-1">Real-time AI traffic monitoring & emergency priority</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full border border-emerald-500/20">
              <span className={`w-2 h-2 rounded-full bg-emerald-500 ${!loading ? 'animate-pulse' : ''}`}></span>
              {loading ? "Connecting..." : "System Active"}
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
              <span className="font-bold text-sm">AD</span>
            </div>
          </div>
        </header>

        {renderContent()}

      </main>
    </div>
  );
}
