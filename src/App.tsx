import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import DashboardAnalytics from "./components/DashboardAnalytics";
import QueueScraperControl from "./components/QueueScraperControl";
import ModerationQueue from "./components/ModerationQueue";
import DirectoryTable from "./components/DirectoryTable";
import { Governorate, BusinessCategory, ScrapeProvider, ScrapeJob, Business, ReviewItem } from "./types";
import { Sliders, RefreshCw, Sparkles } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("analytics");
  
  // Platform datasets state definitions
  const [analytics, setAnalytics] = useState<any>(null);
  const [jobs, setJobs] = useState<ScrapeJob[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  
  // Loading indicators
  const [loading, setLoading] = useState<Record<string, boolean>>({
    analytics: true,
    jobs: true,
    reviews: true,
    businesses: true,
    actions: false
  });

  // Pull active status from backend
  const fetchAllData = async () => {
    try {
      // Parallel fetch for speed
      const [resAnalytic, resJobs, resReviews, resBusinesses] = await Promise.all([
        fetch("/api/analytics"),
        fetch("/api/jobs"),
        fetch("/api/reviews"),
        fetch("/api/businesses")
      ]);

      const [dataAnalytic, dataJobs, dataReviews, dataBusinesses] = await Promise.all([
        resAnalytic.json(),
        resJobs.json(),
        resReviews.json(),
        resBusinesses.json()
      ]);

      setAnalytics(dataAnalytic);
      setJobs(dataJobs);
      setReviews(dataReviews);
      setBusinesses(dataBusinesses);
    } catch (err) {
      console.error("Failed to load initial sandbox DB status:", err);
    } finally {
      setLoading({
        analytics: false,
        jobs: false,
        reviews: false,
        businesses: false,
        actions: false
      });
    }
  };

  // Execute initial load
  useEffect(() => {
    fetchAllData();
  }, []);

  // Set 2-second pooling interval to show live logs & progress values recursively if a job is enqueued
  useEffect(() => {
    const hasRunningJob = jobs.some(j => j.status === "RUNNING");
    
    if (hasRunningJob) {
      const pollTimer = setInterval(async () => {
        try {
          const [resJobs, resReviews, resAnalytic] = await Promise.all([
            fetch("/api/jobs"),
            fetch("/api/reviews"),
            fetch("/api/analytics")
          ]);
          const dataJobs = await resJobs.json();
          const dataReviews = await resReviews.json();
          const dataAnalytic = await resAnalytic.json();

          setJobs(dataJobs);
          setReviews(dataReviews);
          setAnalytics(dataAnalytic);
        } catch (e) {
          console.error("Polling error:", e);
        }
      }, 2000);

      return () => clearInterval(pollTimer);
    }
  }, [jobs]);

  // Queue manipulation triggers
  const executeStartJob = async (governorate: Governorate, category: BusinessCategory, source: ScrapeProvider, limit: number) => {
    setLoading(prev => ({ ...prev, actions: true }));
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ governorate, category, source, limit })
      });
      if (res.ok) {
        await fetchAllData();
      } else {
        const err = await res.json();
        alert(err.error || "Execution failed");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(prev => ({ ...prev, actions: false }));
    }
  };

  const executePauseJob = async (id: string) => {
    try {
      await fetch(`/api/jobs/${id}/pause`, { method: "POST" });
      await fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const executeResumeJob = async (id: string) => {
    try {
      const res = await fetch(`/api/jobs/${id}/resume`, { method: "POST" });
      if (res.ok) {
        await fetchAllData();
      } else {
        const err = await res.json();
        alert(err.error || "Could not resume");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const executeCancelJob = async (id: string) => {
    try {
      await fetch(`/api/jobs/${id}/cancel`, { method: "POST" });
      await fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const executeDeleteJob = async (id: string) => {
    try {
      await fetch(`/api/jobs/${id}`, { method: "DELETE" });
      await fetchAllData();
    } catch (e) {
      console.error(e);
    }
  };

  // Moderation workspace triggers
  const executeApproveItem = async (id: string, updatedData: any) => {
    setLoading(prev => ({ ...prev, reviews: true }));
    try {
      const res = await fetch(`/api/reviews/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      if (res.ok) {
        await fetchAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(prev => ({ ...prev, reviews: false }));
    }
  };

  const executeRejectItem = async (id: string) => {
    setLoading(prev => ({ ...prev, reviews: true }));
    try {
      const res = await fetch(`/api/reviews/${id}/reject`, { method: "POST" });
      if (res.ok) {
        await fetchAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(prev => ({ ...prev, reviews: false }));
    }
  };

  const executeMergeItem = async (id: string, existingId: string, fieldsToOverride: any) => {
    setLoading(prev => ({ ...prev, reviews: true }));
    try {
      const res = await fetch(`/api/reviews/${id}/merge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ existingBusinessId: existingId, fieldsToOverride })
      });
      if (res.ok) {
        await fetchAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(prev => ({ ...prev, reviews: false }));
    }
  };

  // Core Directory Deletion
  const executeDeleteBusiness = async (id: string) => {
    setLoading(prev => ({ ...prev, businesses: true }));
    try {
      const res = await fetch(`/api/businesses/${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchAllData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(prev => ({ ...prev, businesses: false }));
    }
  };

  const runningJobsCount = jobs.filter(j => j.status === "RUNNING").length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans leading-relaxed">
      
      {/* 1. Sidebar Panel Nav */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        pendingCount={reviews.length}
        approvedCount={businesses.length}
        runningJobsCount={runningJobsCount}
      />

      {/* 2. Main Content Board */}
      <main className="flex-1 p-8 overflow-y-auto">
        
        {/* Top Header Section with Info Card */}
        <div className="mb-6 bg-slate-900 text-white rounded-none p-6 shadow-sm border border-slate-950 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-[6px] border-l-slate-950">
          <div>
            <span className="text-[9px] font-mono font-black text-emerald-400 tracking-widest uppercase block mb-1">DEPLOYMENT MODE: STACK ACTIVE</span>
            <h1 className="text-sm font-black uppercase tracking-widest">Iraqi Business Data Engine Sandbox</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl font-medium tracking-wide leading-relaxed">
              Simulating Cloudflare Queues enqueuing, D1 relational tables indexing, R2 bucket storage pipelines, and manual Levenshtein deduplication.
            </p>
          </div>
          <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest bg-slate-800 border border-slate-700 px-3.5 py-2.5 rounded-none shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-200">Local Cache: Active</span>
          </div>
        </div>

        {/* Tab Router Switch */}
        <div className="space-y-6">
          {activeTab === "analytics" && (
            <DashboardAnalytics 
              data={analytics} 
              loading={loading.analytics} 
              onRefresh={fetchAllData}
            />
          )}

          {activeTab === "scraper" && (
            <QueueScraperControl 
              jobs={jobs}
              onStartJob={executeStartJob}
              onPauseJob={executePauseJob}
              onResumeJob={executeResumeJob}
              onCancelJob={executeCancelJob}
              onDeleteJob={executeDeleteJob}
              loading={loading.actions}
            />
          )}

          {activeTab === "moderation" && (
            <ModerationQueue 
              items={reviews}
              approvedBusinesses={businesses}
              onApproveItem={executeApproveItem}
              onRejectItem={executeRejectItem}
              onMergeItem={executeMergeItem}
              loading={loading.reviews}
            />
          )}

          {activeTab === "directory" && (
            <DirectoryTable 
              businesses={businesses}
              onDeleteBusiness={executeDeleteBusiness}
              loading={loading.businesses}
            />
          )}
        </div>

      </main>
    </div>
  );
}
