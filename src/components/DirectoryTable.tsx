import React, { useState } from "react";
import { 
  Search, 
  MapPin, 
  Globe, 
  Phone, 
  Trash2, 
  Download, 
  CheckCircle, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import { Business, Governorate, BusinessCategory } from "../types";

interface DirectoryTableProps {
  businesses: Business[];
  onDeleteBusiness: (id: string) => void;
  loading: boolean;
}

export default function DirectoryTable({
  businesses,
  onDeleteBusiness,
  loading
}: DirectoryTableProps) {
  // Filters state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterGov, setFilterGov] = useState<string>("all");
  const [filterCat, setFilterCat] = useState<string>("all");
  
  // Export selectors
  const [exportFormat, setExportFormat] = useState<"csv" | "json">("csv");

  // Filter application
  const filtered = businesses.filter((b) => {
    const matchesSearch = 
      b.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.phone.includes(searchTerm) ||
      (b.address && b.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.description && b.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesGov = filterGov === "all" || b.governorate === filterGov;
    const matchesCat = filterCat === "all" || b.category === filterCat;

    return matchesSearch && matchesGov && matchesCat;
  });

  // Direct server triggers for genuine CSV/JSON download
  const handleExportData = () => {
    const params = new URLSearchParams();
    params.append("format", exportFormat);
    if (filterGov !== "all") params.append("governorate", filterGov);
    if (filterCat !== "all") params.append("category", filterCat);

    // Create a real window trigger download link (compatible with iFrames too)
    window.open(`/api/export?${params.toString()}`, "_blank");
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header with direct dataset export controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-sm font-black text-slate-900 tracking-widest uppercase">Verified Ingested Directory</h2>
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wide mt-1">Fully structured, normalized, and approved Iraqi business listings.</p>
        </div>

        {/* Export Control */}
        <div className="bg-slate-50 p-2.5 border border-slate-200 rounded-none flex items-center space-x-3 text-[11px] uppercase font-bold tracking-wide">
          <span className="text-slate-500 pl-1">Export Option:</span>
          
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as "csv" | "json")}
            className="text-xs font-black bg-white border border-slate-200 outline-none px-2.5 py-1.5 rounded-none uppercase cursor-pointer"
          >
            <option value="csv">CSV FORMAT (Excel-Safe)</option>
            <option value="json">JSON Schema Document</option>
          </select>

          <button
            type="button"
            onClick={handleExportData}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-none border border-slate-900 transition-colors flex items-center space-x-1.5 shadow-sm tracking-widest"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Generate Dataset</span>
          </button>
        </div>
      </div>

      {/* 2. Filters Grid row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white border border-slate-200 p-4 rounded-none shadow-sm border-l-4 border-l-slate-900">
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search names, phone keys, descriptors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs font-bold pl-9 pr-3 py-2.5 border border-slate-200 focus:border-slate-900 bg-white rounded-none outline-none tracking-wide"
          />
        </div>

        {/* Gov Filter */}
        <select
          value={filterGov}
          onChange={(e) => setFilterGov(e.target.value)}
          className="text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none uppercase tracking-wide cursor-pointer text-slate-900"
        >
          <option value="all">Filters: All Governorates</option>
          {Object.values(Governorate).map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none uppercase tracking-wide cursor-pointer text-slate-900"
        >
          <option value="all">Filters: All Categories</option>
          {Object.values(BusinessCategory).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

      </div>

      {/* 3. Businesses Grid Directory Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {loading ? (
          <div className="text-center py-20 lg:col-span-2 text-slate-400 text-xs uppercase font-black tracking-widest leading-relaxed">
            Refetching approved index entries...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 lg:col-span-2 text-slate-400 text-xs uppercase font-black tracking-widest leading-relaxed">
            No approved listings match active filter factors.
          </div>
        ) : (
          filtered.map((b) => (
            <div 
              key={b.id} 
              className="bg-white border border-slate-200 rounded-none p-5 shadow-sm hover:border-slate-400 [&:nth-child(even)]:border-r-4 [&:nth-child(even)]:border-r-slate-900 [&:nth-child(odd)]:border-l-4 [&:nth-child(odd)]:border-l-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header detail */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xs font-black text-slate-900 inline-flex items-center space-x-1.5 uppercase tracking-wide">
                      <span>{b.business_name}</span>
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                    </h3>
                    <div className="flex items-center space-x-2 mt-1.5">
                      <span className="text-[10px] font-black text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-none uppercase tracking-wider">
                        {b.governorate}
                      </span>
                      <span className="text-[10px] font-black text-slate-800 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-none uppercase tracking-wider">
                        {b.category}
                      </span>
                    </div>
                  </div>
                  
                  {/* Rating indicator */}
                  {b.rating && (
                    <div className="flex items-center text-xs font-black text-amber-800 bg-amber-50 border border-amber-350 px-2 py-1 rounded-none tracking-tight">
                      <span>★ {b.rating}</span>
                      <span className="text-[9px] text-slate-500 ml-1 font-mono font-bold">({b.review_count})</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed mb-4 normal-case font-medium">
                  {b.description}
                </p>

                {/* Contacts block */}
                <div className="space-y-2 border-t border-slate-150 pt-3 mb-4 text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-slate-400 font-mono" />
                    <span className="font-mono font-black text-slate-900">{b.phone}</span>
                    {b.whatsapp && (
                      <span className="text-[8px] font-mono font-black border border-emerald-500 bg-emerald-500 text-white px-1 py-0.5 rounded-none tracking-widest leading-none">
                        WHATSAPP READY
                      </span>
                    )}
                  </div>
                  {b.website && (
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-slate-400" />
                      <a href={b.website} target="_blank" rel="noopener noreferrer" className="text-slate-800 hover:underline inline-flex items-center space-x-0.5 font-bold normal-case">
                        <span className="truncate max-w-[180px]">{b.website}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                    <span className="line-clamp-1 normal-case font-semibold text-slate-700">{b.address}</span>
                  </div>
                </div>
              </div>

              {/* Bottom footer triggers */}
              <div className="border-t border-slate-150 pt-3 flex items-center justify-between text-xs font-black">
                {/* Coordinates maps link */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${b.latitude},${b.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-none border border-slate-900 flex items-center space-x-1.5 shadow-sm transition-all"
                >
                  <span>Plot GPS Coordinates</span>
                  <ArrowUpRight className="h-3 w-3 text-white" />
                </a>

                {/* Direct deletion */}
                <button
                  type="button"
                  onClick={() => onDeleteBusiness(b.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-none transition-colors inline-block"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

            </div>
          ))
        )}

      </div>
    </div>
  );
}
