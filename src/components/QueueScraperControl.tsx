import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Pause, 
  X, 
  Trash2, 
  Settings, 
  Terminal, 
  Loader2, 
  CheckCircle, 
  AlertTriangle 
} from "lucide-react";
import { Governorate, BusinessCategory, ScrapeProvider, ScrapeJob, JobStatus } from "../types";

interface QueueScraperControlProps {
  jobs: ScrapeJob[];
  onStartJob: (governorate: Governorate, category: BusinessCategory, source: ScrapeProvider, limit: number) => void;
  onPauseJob: (id: string) => void;
  onResumeJob: (id: string) => void;
  onCancelJob: (id: string) => void;
  onDeleteJob: (id: string) => void;
  loading: boolean;
}

export default function QueueScraperControl({
  jobs,
  onStartJob,
  onPauseJob,
  onResumeJob,
  onCancelJob,
  onDeleteJob,
  loading
}: QueueScraperControlProps) {
  // Input selectors
  const [selectedGov, setSelectedGov] = useState<Governorate>(Governorate.BAGHDAD);
  const [selectedCategory, setSelectedCategory] = useState<BusinessCategory>(BusinessCategory.RESTAURANTS);
  const [selectedSource, setSelectedSource] = useState<ScrapeProvider>(ScrapeProvider.GOOGLE_MAPS);
  const [scrapeLimit, setScrapeLimit] = useState<number>(10);

  const logConsoleRef = useRef<HTMLDivElement>(null);

  // Active running job selection
  const activeJob = jobs.find(j => j.status === JobStatus.RUNNING || j.status === JobStatus.PENDING);
  const archivedJobs = jobs.filter(j => j.status !== JobStatus.RUNNING && j.status !== JobStatus.PENDING);

  // Auto-scroll the log console to the bottom on new log line entry
  useEffect(() => {
    if (logConsoleRef.current) {
      logConsoleRef.current.scrollTop = logConsoleRef.current.scrollHeight;
    }
  }, [activeJob?.logs?.length]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Job Creation Config Panel */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm border-l-4 border-l-slate-900">
        <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest mb-4 pb-2 border-b border-slate-200 flex items-center space-x-2">
          <Settings className="h-4 w-4 text-slate-900" />
          <span>Ingestion Parameters</span>
        </h3>

        <div className="space-y-4">
          {/* Governorate selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Iraqi Governorate Boundary</label>
            <select
              value={selectedGov}
              onChange={(e) => setSelectedGov(e.target.value as Governorate)}
              disabled={activeJob !== undefined}
              className="w-full text-xs font-bold border border-slate-200 hover:border-slate-350 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none transition-colors uppercase tracking-wide cursor-pointer"
            >
              {Object.values(Governorate).map((gov) => (
                <option key={gov} value={gov}>{gov} Governorate</option>
              ))}
            </select>
          </div>

          {/* Category selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Target Business Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as BusinessCategory)}
              disabled={activeJob !== undefined}
              className="w-full text-xs font-bold border border-slate-200 hover:border-slate-350 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none transition-colors uppercase tracking-wide cursor-pointer"
            >
              {Object.values(BusinessCategory).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Scraper source selector */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-450 uppercase tracking-widest block">Scraping Provider Source</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: ScrapeProvider.GOOGLE_MAPS, label: "Google Maps" },
                { id: ScrapeProvider.FACEBOOK, label: "Facebook" },
                { id: ScrapeProvider.INSTAGRAM, label: "Instagram" },
                { id: ScrapeProvider.WEBSITE, label: "Website Parser" }
              ].map((p) => {
                const isSelected = selectedSource === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedSource(p.id as ScrapeProvider)}
                    disabled={activeJob !== undefined}
                    className={`text-[9px] font-black p-2.5 border rounded-none text-center transition-all uppercase tracking-widest ${
                      isSelected 
                        ? "bg-slate-900 text-white border-slate-900" 
                        : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Result limit */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-[10px] font-black text-slate-700 uppercase tracking-wider">
              <span>Collection Depth Limit</span>
              <span className="font-mono text-slate-900 font-extrabold">{scrapeLimit} business records</span>
            </div>
            <input
              type="range"
              min="5"
              max="35"
              step="5"
              value={scrapeLimit}
              onChange={(e) => setScrapeLimit(Number(e.target.value))}
              disabled={activeJob !== undefined}
              className="w-full text-slate-950 accent-slate-900 cursor-pointer h-1.5 bg-slate-100 rounded-none border border-slate-200"
            />
          </div>

          {/* Submit Trigger */}
          <button
            type="button"
            onClick={() => onStartJob(selectedGov, selectedCategory, selectedSource, scrapeLimit)}
            disabled={activeJob !== undefined || loading}
            className="w-full mt-4 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 text-white text-xs font-black uppercase tracking-widest rounded-none border border-slate-900 transition-colors flex items-center justify-center space-x-2 shadow-sm"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 text-emerald-400" />
            )}
            <span>Enque Cloudflare Worker Job</span>
          </button>
        </div>
      </div>

      {/* 2. Live Job Progress & Auditing Scrolling Terminal Logs */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm lg:col-span-2 flex flex-col justify-between h-auto min-h-[420px]">
        
        {/* Terminal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2">
            <Terminal className="h-4 w-4 text-slate-900" />
            <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">Scraping Execution Output</h3>
          </div>
          <div className="flex items-center space-x-2">
            {activeJob && (
              <span className="text-[9px] font-mono font-black tracking-widest bg-emerald-500 text-white px-2 py-0.5 rounded-none animate-pulse">
                SIM_ACTIVE
              </span>
            )}
            <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">Port: CF-Queue</span>
          </div>
        </div>

        {/* Dynamic State Layout */}
        {!activeJob ? (
          <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
            <div className="h-10 w-10 text-slate-500 bg-slate-50 flex items-center justify-center border border-slate-200 rounded-none mb-3 font-mono font-black">
              CLI
            </div>
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Executor Status: Idle</h4>
            <p className="text-[10px] text-slate-400 max-w-xs mt-1.5 uppercase font-bold tracking-wide leading-relaxed">
              Target a governorate and trigger a collection job to populate queue, run deduplication filters, and compile records.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col pt-4 overflow-hidden justify-between">
            {/* Stats indicators */}
            <div className="grid grid-cols-4 gap-px bg-slate-200 border border-slate-200 text-center mb-4">
              <div className="bg-slate-50 py-3 px-1">
                <span className="text-[9px] font-black text-slate-455 uppercase tracking-wide block">GOV AREA</span>
                <span className="text-xs font-black text-slate-800 block truncate uppercase">{activeJob.governorate}</span>
              </div>
              <div className="bg-slate-50 py-3 px-1">
                <span className="text-[9px] font-black text-slate-455 uppercase tracking-wide block">INGESTED</span>
                <span className="text-xs font-mono font-black text-slate-900 block">{activeJob.records_collected} / {activeJob.total_limit}</span>
              </div>
              <div className="bg-slate-50 py-3 px-1">
                <span className="text-[9px] font-black text-red-500 uppercase tracking-wide block">DUP FLAGS</span>
                <span className="text-xs font-mono font-black text-red-600 block">{activeJob.duplicates_found}</span>
              </div>
              <div className="bg-slate-50 py-3 px-1 flex flex-col justify-center items-center">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-wide block">EXEC STATUS</span>
                <span className="text-[10px] font-black text-emerald-600 tracking-widest font-mono animate-pulse uppercase leading-none mt-1">{activeJob.status}</span>
              </div>
            </div>

            {/* Simulated progress slider bar */}
            <div className="space-y-1.5 mb-4">
              <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-wider">
                <span>Crawl Ingestion Progress</span>
                <span className="font-mono text-slate-900">{activeJob.progress}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-none overflow-hidden border border-slate-200">
                <div 
                  className="h-full bg-slate-900 rounded-none transition-all duration-300"
                  style={{ width: `${activeJob.progress}%` }}
                />
              </div>
            </div>

            {/* Scrolling logs box */}
            <div 
              ref={logConsoleRef}
              className="flex-1 bg-slate-950 text-sky-400 p-4 border border-slate-900 font-mono text-[9px] space-y-1.5 leading-relaxed overflow-y-auto max-h-[160px] shadow-inner"
            >
              {activeJob.logs.map((log, idx) => {
                let textClass = "text-sky-400";
                if (log.includes("WARNING") || log.includes("duplicate")) {
                  textClass = "text-red-400 font-black";
                } else if (log.includes("completed") || log.includes("Success")) {
                  textClass = "text-emerald-400 font-black";
                }
                return (
                  <div key={idx} className={textClass}>
                    <span className="text-slate-600 mr-1 opacity-50">&gt;</span>
                    {log}
                  </div>
                );
              })}
            </div>

            {/* active job control buttons */}
            <div className="flex items-center space-x-3 mt-4">
              {activeJob.status === JobStatus.RUNNING ? (
                <button
                  type="button"
                  onClick={() => onPauseJob(activeJob.id)}
                  className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black uppercase tracking-widest rounded-none border border-amber-500 transition-colors flex items-center justify-center space-x-1.5 shadow"
                >
                  <Pause className="h-3 w-3" />
                  <span>Pause Ingestion</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onResumeJob(activeJob.id)}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-widest rounded-none border border-emerald-600 transition-colors flex items-center justify-center space-x-1.5 shadow"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Resume</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onCancelJob(activeJob.id)}
                className="px-4 py-2.5 border border-slate-350 hover:bg-slate-50 text-slate-800 text-xs font-black uppercase tracking-widest rounded-none transition-colors flex items-center justify-center space-x-1 shadow-sm"
              >
                <X className="h-3.5 w-3.5 text-red-600" />
                <span>Stop Job</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Job History Audit Log List */}
      <div className="bg-white border border-slate-200 rounded-none p-6 shadow-sm lg:col-span-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">Scraping Pipeline Execution History</h3>
          <span className="text-[10px] font-mono font-black bg-slate-900 text-white px-2 py-0.5 border border-slate-900 uppercase">
            {archivedJobs.length} past runs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Governorate</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Source Provider</th>
                <th className="py-3 px-4">Duplicates</th>
                <th className="py-3 px-4">Collected</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 uppercase text-[11px] font-bold text-slate-705">
              {archivedJobs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400 text-xs tracking-wider">
                    No historic jobs logged. Run some scraper operations.
                  </td>
                </tr>
              ) : (
                archivedJobs.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-50/75 transition-colors">
                    <td className="py-3 px-4 font-black text-slate-900">{j.governorate}</td>
                    <td className="py-3 px-4 font-bold text-slate-600">{j.category}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 border border-slate-200 bg-slate-50 text-[9px] font-mono font-black tracking-wide text-slate-700">
                        {j.source === "googleMaps" ? "G-Maps" : j.source}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-black text-red-600">{j.duplicates_found}</td>
                    <td className="py-3 px-4 font-mono text-slate-500 font-black">{j.records_collected}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 border text-[9px] font-mono font-black ${
                        j.status === "COMPLETED" 
                          ? "bg-emerald-500 text-white border-emerald-500" 
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}>
                        {j.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteJob(j.id)}
                        className="p-2 border border-slate-200 hover:border-red-650 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-none transition-colors inline-flex"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
