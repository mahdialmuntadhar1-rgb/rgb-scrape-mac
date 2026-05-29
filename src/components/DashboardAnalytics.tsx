import React from "react";
import { 
  Building, 
  CheckSquare, 
  Layers, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  Map, 
  PieChart 
} from "lucide-react";

interface AnalyticsData {
  totalBusinesses: number;
  totalPendingReview: number;
  totalJobsRun: number;
  totalRecordsCollected: number;
  totalDuplicatesFlagged: number;
  duplicateRate: number;
  approvalRate: number;
  byGovernorate: Record<string, number>;
  byCategory: Record<string, number>;
  sourcePerformance: Record<string, number>;
}

interface DashboardAnalyticsProps {
  data: AnalyticsData | null;
  loading: boolean;
  onRefresh: () => void;
}

export default function DashboardAnalytics({ data, loading, onRefresh }: DashboardAnalyticsProps) {
  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 bg-slate-100 rounded-none animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-none animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-96 bg-white border border-slate-200 rounded-none animate-pulse lg:col-span-2" />
          <div className="h-96 bg-white border border-slate-200 rounded-none animate-pulse" />
        </div>
      </div>
    );
  }

  // Find governorates and categories with positive counts, sort them
  const activeGovs = Object.entries(data.byGovernorate)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8); // Top 8 governorates

  const activeCategories = Object.entries(data.byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6); // Top 6 categories

  const cardItems = [
    {
      title: "Core Business Directory",
      value: data.totalBusinesses,
      status: "Verified & Normal Approved",
      colorClass: "border-l-[6px] border-l-slate-900 bg-white",
      icon: Building,
      textColor: "text-slate-900"
    },
    {
      title: "Manual Review Queue",
      value: data.totalPendingReview,
      status: "Scraped pending human oversight",
      colorClass: "border-l-[6px] border-l-red-500 bg-white",
      icon: CheckSquare,
      textColor: "text-red-500"
    },
    {
      title: "Ingestion Duplicate Rate",
      value: `${data.duplicateRate}%`,
      status: `${data.totalDuplicatesFlagged} matching fingerprints flags`,
      colorClass: "border-l-[6px] border-l-amber-500 bg-white",
      icon: AlertTriangle,
      textColor: "text-amber-600"
    },
    {
      title: "Background Job Runs",
      value: data.totalJobsRun,
      status: `${data.totalRecordsCollected} total enqueued items`,
      colorClass: "border-l-[6px] border-l-blue-600 bg-white",
      icon: Layers,
      textColor: "text-blue-600"
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header section with geometric border details */}
      <div className="flex items-center justify-between">
        <div className="border-l-4 border-slate-900 pl-4">
          <h2 className="text-2xl font-black text-slate-900 uppercase">Business Discovery Analytics</h2>
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Live operational database audit of the Iraqi Directory Ingestion Pipeline.</p>
        </div>
        <button
          onClick={onRefresh}
          className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider rounded-none transition-colors flex items-center space-x-2 shadow-sm"
        >
          <span>Refresh Database Stats</span>
        </button>
      </div>

      {/* Numerical Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardItems.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className={`border border-slate-200 p-6 rounded-none relative overflow-hidden flex flex-col justify-between shadow-sm min-h-[140px] ${card.colorClass}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2">
                    {card.title}
                  </span>
                  <span className={`text-4.5xl font-black tracking-tighter block leading-none ${card.textColor}`}>
                    {card.value}
                  </span>
                </div>
                <div className="p-2 border border-slate-100 bg-slate-50">
                  <Icon className="h-4 w-4 text-slate-800" />
                </div>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3 flex items-center space-x-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <Clock className="h-3 w-3" />
                <span>{card.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Governorate performance distribution - Bento Card */}
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <Map className="h-5 w-5 text-slate-900" />
              <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">Geographical Ingestion Densities</h3>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 border border-slate-250">By approved records</span>
          </div>
          
          <div className="space-y-4">
            {activeGovs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs uppercase font-bold">
                No verified businesses in target region yet. Run a scraper job to collect listing data.
              </div>
            ) : (
              activeGovs.map(([gov, count]) => {
                const maxCount = Math.max(...Object.values(data.byGovernorate));
                const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                return (
                  <div key={gov} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wide">
                      <span>{gov} Governorate</span>
                      <span className="font-mono text-slate-900 font-black">{count} approved</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-none overflow-hidden flex border border-slate-200">
                      <div 
                        style={{ width: `${percentage}%` }}
                        className="bg-slate-900 rounded-none transition-all duration-500 hover:bg-slate-800"
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Business Category distribution */}
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
              <div className="flex items-center space-x-2">
                <PieChart className="h-5 w-5 text-slate-900" />
                <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">Top Business Categories</h3>
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 border border-slate-150">Matrix</span>
            </div>

            <div className="space-y-4">
              {activeCategories.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs uppercase font-bold">
                  No category metrics compiled yet.
                </div>
              ) : (
                activeCategories.map(([cat, count]) => {
                  const total = data.totalBusinesses;
                  const ratio = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={cat} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-b-0">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">{cat}</h4>
                        <span className="text-[10px] text-slate-400 font-medium uppercase font-semibold">{ratio}% OF CORE INDEX</span>
                      </div>
                      <span className="px-3 py-1 font-mono font-black text-xs bg-slate-900 text-white border border-slate-900">
                        {count}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Source distribution summary metrics */}
          <div className="mt-8 pt-4 border-t border-slate-200">
            <h4 className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-slate-400 mb-3 block">
              Source Provider Performance
            </h4>
            <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-bold">
              {Object.entries(data.sourcePerformance).map(([src, count]) => (
                <div key={src} className="flex justify-between items-center bg-slate-50 border border-slate-150 px-2.5 py-1.5">
                  <span className="text-slate-400">{src === "googleMaps" ? "G-Maps" : src === "facebook" ? "FB" : src === "instagram" ? "Insta" : "Web"}</span>
                  <span className="font-black text-slate-900 font-mono">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
