import React from "react";
import { 
  LayoutDashboard, 
  Play, 
  CheckSquare, 
  Layers, 
  MapPin, 
  Building 
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingCount: number;
  approvedCount: number;
  runningJobsCount: number;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  pendingCount, 
  approvedCount,
  runningJobsCount
}: SidebarProps) {
  const menuItems = [
    { id: "analytics", label: "Analytics Dashboard", icon: LayoutDashboard, badge: null },
    { id: "scraper", label: "Scraper Control", icon: Play, badge: runningJobsCount > 0 ? "LIVE" : null },
    { id: "moderation", label: "Review Queue", icon: CheckSquare, badge: pendingCount > 0 ? pendingCount : null },
    { id: "directory", label: "Business Directory", icon: Building, badge: approvedCount > 0 ? approvedCount : null },
  ];

  return (
    <div className="w-80 border-r border-slate-200 bg-white h-screen sticky top-0 flex flex-col justify-between overflow-hidden">
      <div>
        {/* IQ-DATA CORE Header theme */}
        <div className="p-6 bg-slate-900 text-white border-b border-slate-900">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-black">🇮🇶</span>
            <div>
              <h1 className="text-lg font-black tracking-tighter uppercase leading-none">IQ-DATA CORE</h1>
              <p className="text-[9px] opacity-75 tracking-[0.28em] font-mono font-bold uppercase mt-1">BI-INTEL PIPELINE</p>
            </div>
          </div>
        </div>

        {/* Navigation Categories */}
        <div className="p-6">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Discovery Modules</p>
          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`btn-nav-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-3 transition-all text-xs font-bold uppercase tracking-wider border-l-4 ${
                    isActive 
                      ? "bg-slate-100 text-slate-900 border-slate-900 font-extrabold" 
                      : "text-slate-400 hover:text-slate-900 hover:bg-slate-50 border-transparent"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <IconComponent className={`h-4 w-4 ${isActive ? "text-slate-900" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && (
                    <span className={`text-[9px] font-mono font-black border uppercase px-2 py-0.5 tracking-tighter ${
                      item.badge === "LIVE"
                        ? "bg-emerald-500 text-white border-emerald-500 animate-pulse"
                        : isActive 
                          ? "bg-slate-900 text-white border-slate-900" 
                          : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Target Regional Info Metadata Indicator */}
      <div className="p-6 border-t border-slate-200">
        <div className="bg-slate-50 border border-slate-200 p-4 border-l-4 border-l-slate-900">
          <div className="flex items-center space-x-2 text-slate-900 font-black text-xs uppercase tracking-wide mb-1.5">
            <MapPin className="h-4 w-4 text-slate-900" />
            <span>Target Region: Iraq</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium leading-relaxed">
            Optimized for all 19 Iraqi governorates. Includes standard <code className="font-mono text-slate-900 bg-slate-200 px-1 py-0.5 rounded-none text-[9px] font-bold">+964</code> phone normalizations.
          </p>
        </div>
        <div className="mt-4 text-center">
          <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold tracking-wider">Version 1.2.0 (D1 Sandbox)</span>
        </div>
      </div>
    </div>
  );
}
