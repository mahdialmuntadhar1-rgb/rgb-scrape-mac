import React, { useState } from "react";
import { 
  Check, 
  X, 
  Merge, 
  Sparkles, 
  AlertTriangle, 
  MapPin, 
  Globe, 
  Phone, 
  Layers, 
  FileEdit, 
  Loader2, 
  ArrowUpRight 
} from "lucide-react";
import { ReviewItem, Governorate, BusinessCategory, Business, DuplicateFlag } from "../types";

interface ModerationQueueProps {
  items: ReviewItem[];
  approvedBusinesses: Business[];
  onApproveItem: (id: string, updatedData: any) => void;
  onRejectItem: (id: string) => void;
  onMergeItem: (id: string, existingId: string, fieldsToOverride: any) => void;
  loading: boolean;
}

export default function ModerationQueue({
  items,
  approvedBusinesses,
  onApproveItem,
  onRejectItem,
  onMergeItem,
  loading
}: ModerationQueueProps) {
  // Selection and edit states
  const [selectedItem, setSelectedItem] = useState<ReviewItem | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [selectedDuplicateId, setSelectedDuplicateId] = useState<string>("");

  // Form states for manual review edit
  const [editName, setEditName] = useState<string>("");
  const [editPhone, setEditPhone] = useState<string>("");
  const [editWebsite, setEditWebsite] = useState<string>("");
  const [editAddress, setEditAddress] = useState<string>("");
  const [editLat, setEditLat] = useState<number>(33.3128);
  const [editLng, setEditLng] = useState<number>(44.3615);
  const [editDescription, setEditDescription] = useState<string>("");
  const [editCategory, setEditCategory] = useState<BusinessCategory>(BusinessCategory.RESTAURANTS);

  // Merge override states
  const [overrideFields, setOverrideFields] = useState<Record<string, boolean>>({
    phone: false,
    website: false,
    description: false,
    address: false,
    latitude: false,
    longitude: false,
  });

  // AI copywriting loader
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const startReviewItem = (item: ReviewItem) => {
    setSelectedItem(item);
    setIsEditing(true);
    setIsMerging(false);

    // Seed form states
    setEditName(item.business_name);
    setEditPhone(item.phone);
    setEditWebsite(item.website || "");
    setEditAddress(item.address);
    setEditLat(item.latitude);
    setEditLng(item.longitude);
    setEditDescription(item.description);
    setEditCategory(item.category);

    if (item.duplicates && item.duplicates.length > 0) {
      setSelectedDuplicateId(item.duplicates[0].existing_id);
    } else {
      setSelectedDuplicateId("");
    }
  };

  // Triggers server-side Gemini copywriting
  const handleAIEnergy = async () => {
    if (!selectedItem) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: editName,
          category: editCategory,
          address: editAddress,
          currentDescription: editDescription
        })
      });
      const data = await res.json();
      if (data.description) {
        setEditDescription(data.description);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const executeApproval = () => {
    if (!selectedItem) return;
    onApproveItem(selectedItem.id, {
      business_name: editName,
      phone: editPhone,
      website: editWebsite,
      address: editAddress,
      latitude: editLat,
      longitude: editLng,
      description: editDescription,
      category: editCategory
    });
    setSelectedItem(null);
    setIsEditing(false);
  };

  const executeMerge = () => {
    if (!selectedItem || !selectedDuplicateId) return;
    onMergeItem(selectedItem.id, selectedDuplicateId, overrideFields);
    setSelectedItem(null);
    setIsMerging(false);
    setOverrideFields({
      phone: false,
      website: false,
      description: false,
      address: false,
      latitude: false,
      longitude: false,
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      
      {/* List Queue Column */}
      <div className="xl:col-span-1 bg-white border border-slate-200 rounded-none p-6 shadow-sm border-l-4 border-l-slate-900">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <h3 className="font-black text-slate-900 text-xs uppercase tracking-widest">Awaiting Ingestion Oversight</h3>
          <span className="px-2 py-0.5 border border-slate-900 bg-slate-900 text-white font-mono font-black text-[9px] uppercase tracking-wider">
            {items.length} items
          </span>
        </div>

        {items.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs uppercase font-bold tracking-wide leading-relaxed">
            🎉 Manual review queue is pristine! All listings cleared or approved.
          </div>
        ) : (
          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {items.map((item) => {
              const hasDup = item.duplicates && item.duplicates.length > 0;
              const isChosen = selectedItem?.id === item.id;
              
              return (
                <div
                  key={item.id}
                  onClick={() => startReviewItem(item)}
                  className={`border p-4 cursor-pointer transition-all rounded-none uppercase text-left ${
                    isChosen 
                      ? "border-slate-900 bg-slate-50 border-l-[6px] border-l-slate-900" 
                      : hasDup
                        ? "border-slate-200 bg-white border-l-[6px] border-l-red-500 hover:bg-slate-50/50"
                        : "border-slate-200 bg-white border-l-[6px] border-l-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-black text-slate-900 line-clamp-1 flex-1 tracking-wide">
                      {item.business_name}
                    </span>
                    <span className="text-[9px] font-black text-slate-400 font-mono tracking-widest ml-1 uppercase bg-slate-50 border border-slate-150 px-1 py-0.5 rounded-none">
                      {item.source === "googleMaps" ? "G-Maps" : item.source}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed mb-3 normal-case font-medium">
                    {item.address}
                  </p>

                  <div className="flex justify-between items-center text-[9px] text-slate-400 font-bold tracking-wide">
                    <div className="flex items-center space-x-1">
                      <Phone className="h-3 w-3 text-slate-450" />
                      <span className="font-mono">{item.phone || "No phone"}</span>
                    </div>
                    {hasDup && (
                      <span className="px-1.5 py-0.5 border border-red-500 bg-red-500 text-white font-black font-mono tracking-tighter flex items-center space-x-0.5 text-[8px]">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        <span>DUP FLAG ({Math.max(...item.duplicates.map(d => d.confidence))}%)</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manual Inspector / Comparison Board Column */}
      <div className="xl:col-span-2 bg-white border border-slate-200 rounded-none p-6 shadow-sm min-h-[500px] flex flex-col justify-between border-l-4 border-l-slate-900">
        
        {!selectedItem ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
            <div className="h-10 w-10 text-slate-500 bg-slate-50 flex items-center justify-center border border-slate-200 rounded-none mb-3 font-mono font-black">
              CLI
            </div>
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Verification Terminal Idle</h4>
            <p className="text-[10px] text-slate-400 max-w-sm mt-1.5 uppercase font-bold tracking-wide leading-relaxed">
              Select any pending business listing from the sidebar queue to inspect coordinates, run phone standardizers, and configure duplicate overrides.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-between h-auto space-y-6">
            
            {/* Header row */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-black text-slate-950 text-sm uppercase tracking-wider">{selectedItem.business_name}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="text-[9px] text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-none font-bold uppercase tracking-wider">
                    Governorate: <strong className="text-slate-900">{selectedItem.governorate}</strong>
                  </span>
                  <span className="text-[9px] text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-none font-bold uppercase tracking-wider">
                    Category: <strong className="text-slate-900">{selectedItem.category}</strong>
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onRejectItem(selectedItem.id)}
                  className="px-4 py-2 bg-white border border-slate-350 hover:bg-red-50 text-slate-800 hover:text-red-700 text-xs font-black uppercase tracking-widest rounded-none transition-colors flex items-center space-x-1 shadow-sm"
                >
                  <X className="h-3 w-3" />
                  <span>Reject</span>
                </button>
              </div>
            </div>

            {/* If duplicate flagged, show detailed warning and side-by-side selectors */}
            {selectedItem.duplicates && selectedItem.duplicates.length > 0 && (
              <div className="bg-red-50/50 border border-red-200 border-l-[6px] border-l-red-600 rounded-none p-4">
                <div className="flex items-start space-x-2 text-red-900 font-extrabold text-xs tracking-wider uppercase mb-2">
                  <AlertTriangle className="h-4.5 w-4.5 text-red-600" />
                  <span>DEDUPLICATOR CRITICAL ALERT: Suspicious Match Found!</span>
                </div>
                <p className="text-[10px] text-slate-600 mb-4 uppercase font-bold tracking-wide leading-relaxed">
                  Our algorithm matched normalized fingerprint factors (distance threshold or phone keys). Choose an existing approved listing to merge or verify as clean.
                </p>

                <div className="space-y-3">
                  {selectedItem.duplicates.map((dup) => {
                    const approvedMatch = approvedBusinesses.find(b => b.id === dup.existing_id) || 
                                          items.find(i => i.id === dup.existing_id); // check queue items too
                                          
                    if (!approvedMatch) return null;
                    const isSelectedMatch = selectedDuplicateId === dup.existing_id;

                    return (
                      <div 
                        key={dup.id} 
                        className={`bg-white border p-3 cursor-pointer transition-all rounded-none ${
                          isSelectedMatch ? "border-red-500 ring-2 ring-red-500/10 shadow-sm" : "border-slate-200"
                        }`}
                        onClick={() => {
                          setSelectedDuplicateId(dup.existing_id);
                          setIsMerging(true);
                          setIsEditing(false);
                        }}
                      >
                        <div className="flex justify-between items-center text-xs font-black uppercase tracking-wide">
                          <span className="text-slate-900 flex items-center space-x-1.5 matches-box">
                            <span>{approvedMatch.business_name}</span>
                            <span className="text-[8px] font-mono font-black border border-emerald-500 bg-emerald-500 text-white px-1 py-0.5 rounded-none tracking-widest">APPROVED INDEX</span>
                          </span>
                          <span className="font-mono text-red-600 bg-red-50 border border-red-150 px-1.5 py-0.5 rounded-none text-[9px] font-black tracking-widest">
                            {dup.confidence}% MATCH
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono mt-2 font-bold uppercase tracking-wider">
                          Reason: {dup.reason}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Worksheets tabs details */}
            <div className="flex border-b border-slate-200 text-xs font-black mb-2">
              <button
                onClick={() => { setIsEditing(true); setIsMerging(false); }}
                className={`pb-2.5 px-4 border-b-4 mr-2 transition-all uppercase text-[10px] tracking-widest ${
                  isEditing 
                    ? "border-slate-950 text-slate-950 font-black" 
                    : "border-transparent text-slate-400 hover:text-slate-600 font-bold"
                }`}
              >
                Manual Metadata Editor
              </button>
              {selectedItem.duplicates && selectedItem.duplicates.length > 0 && (
                <button
                  onClick={() => { setIsMerging(true); setIsEditing(false); }}
                  className={`pb-2.5 px-4 border-b-4 transition-all uppercase text-[10px] tracking-widest ${
                    isMerging 
                      ? "border-red-500 text-red-600 font-black" 
                      : "border-transparent text-slate-400 hover:text-slate-600 font-bold"
                  }`}
                >
                  Side-By-Side Merger Overrides
                </button>
              )}
            </div>

            {/* TAB 1: EDIT MANUAL INFO */}
            {isEditing && (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Business Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest block">Business Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none tracking-wide"
                    />
                  </div>

                  {/* Standardized Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest block">Standardized Phone</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+964xxxxxxxxxx"
                      className="w-full text-xs font-mono font-black border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none tracking-wide text-slate-900"
                    />
                  </div>

                  {/* Website */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Website URL (Optional)</label>
                    <input
                      type="text"
                      value={editWebsite}
                      onChange={(e) => setEditWebsite(e.target.value)}
                      placeholder="https://..."
                      className="w-full text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none text-slate-900"
                    />
                  </div>

                  {/* Category Map */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Matched Core Category</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value as BusinessCategory)}
                      className="w-full text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none uppercase tracking-wide cursor-pointer text-slate-900"
                    >
                      {Object.values(BusinessCategory).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Lat coords */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Latitude Coordinates</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={editLat}
                      onChange={(e) => setEditLat(Number(e.target.value))}
                      className="w-full text-xs font-mono font-black border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none"
                    />
                  </div>

                  {/* Lng coords */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Longitude Coordinates</label>
                    <input
                      type="number"
                      step="0.000001"
                      value={editLng}
                      onChange={(e) => setEditLng(Number(e.target.value))}
                      className="w-full text-xs font-mono font-black border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none"
                    />
                  </div>
                </div>

                {/* Extended human readable address */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Human Readable Address</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full text-xs font-bold border border-slate-200 focus:border-slate-900 bg-white rounded-none px-3 py-2.5 outline-none tracking-wide text-slate-900"
                  />
                </div>

                {/* Copwrite Description with Gemini integrated trigger */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-black text-slate-455 uppercase tracking-widest block">Business Description / Ingestion Copywriter</label>
                    <button
                      type="button"
                      onClick={handleAIEnergy}
                      disabled={aiLoading}
                      className="px-3 py-1.5 text-[9px] font-black text-white bg-slate-900 hover:bg-slate-800 rounded-none transition-colors flex items-center space-x-1.5 uppercase tracking-wider border border-slate-900 shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200"
                    >
                      {aiLoading ? (
                        <Loader2 className="h-3 w-3 animate-spin text-slate-400" />
                      ) : (
                        <Sparkles className="h-3 w-3 text-emerald-400" />
                      )}
                      <span>Enrich with Gemini</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full text-xs font-bold border border-slate-200 focus:border-slate-905 bg-white rounded-none px-3 py-2.5 leading-relaxed outline-none"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: MERGE LOGIC */}
            {isMerging && selectedDuplicateId && (
              <div className="space-y-4">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wide leading-relaxed bg-slate-50 border border-slate-200 p-3.5 rounded-none">
                  Select candidate scraper fields below to replace empty or inaccurate values in our approved database directory.
                </div>

                {(() => {
                  const approvedMatch = approvedBusinesses.find(b => b.id === selectedDuplicateId);
                  if (!approvedMatch) return <p className="text-xs font-black uppercase text-red-600">Conflict matching target not found in Directory index.</p>;

                  return (
                    <div className="border border-slate-200 rounded-none overflow-hidden divide-y divide-slate-150">
                      
                      {/* Grid comparison rows */}
                      {[
                        { field: "phone", label: "Phone Standardized", existing: approvedMatch.phone, scraped: selectedItem.phone },
                        { field: "website", label: "Website URL", existing: approvedMatch.website || "N/A", scraped: selectedItem.website || "N/A" },
                        { field: "address", label: "Address", existing: approvedMatch.address, scraped: selectedItem.address },
                        { field: "description", label: "Description Copy", existing: approvedMatch.description, scraped: selectedItem.description },
                        { field: "latitude", label: "Latitude", existing: approvedMatch.latitude.toString(), scraped: selectedItem.latitude.toString() },
                        { field: "longitude", label: "Longitude", existing: approvedMatch.longitude.toString(), scraped: selectedItem.longitude.toString() },
                      ].map((row) => (
                        <div key={row.field} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3 items-center text-[11px] font-bold uppercase tracking-wide">
                          <div className="md:col-span-3 text-slate-400 tracking-tight">{row.label}</div>
                          <div className="md:col-span-4 text-slate-500 line-clamp-2 pr-2">
                            Index: <span className="text-slate-900 not-italic font-mono font-black">{row.existing}</span>
                          </div>
                          <div className="md:col-span-4 text-slate-800 line-clamp-2">
                            Scraped: <span className="font-mono font-black text-slate-900">{row.scraped}</span>
                          </div>
                          <div className="md:col-span-1 text-right flex justify-end">
                            <input
                              type="checkbox"
                              checked={overrideFields[row.field]}
                              onChange={(e) => setOverrideFields({ ...overrideFields, [row.field]: e.target.checked })}
                              className="accent-slate-900 h-4.5 w-4.5 rounded-none border border-slate-350 cursor-pointer text-slate-900"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Bottom Actions Row */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
              {isMerging ? (
                <button
                  type="button"
                  onClick={executeMerge}
                  className="px-6 py-3 bg-red-650 hover:bg-red-700 text-white text-xs font-black uppercase tracking-widest rounded-none border border-red-650 flex items-center space-x-1.5 shadow-sm transition-all"
                >
                  <Merge className="h-4 w-4" />
                  <span>Execute Merge Overrides</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={executeApproval}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-widest rounded-none border border-slate-900 flex items-center space-x-1.5 shadow-sm transition-all"
                >
                  <Check className="h-4 w-4 font-black" />
                  <span>Approve to Directory</span>
                </button>
              )}
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
