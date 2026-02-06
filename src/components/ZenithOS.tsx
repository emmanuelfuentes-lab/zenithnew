import React, { useCallback, useEffect, useState, Children } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  RefreshCw,
  Folder,
  FileText,
  Plus,
  Monitor,
  ArrowLeft,
  Database,
  Eye,
  EyeOff } from
'lucide-react';
import { ZenithService } from '../services/ZenithService';
// --- Types ---
type ViewMode = 'pipeline' | 'registry' | 'history';
type DeviceMode = 'desktop' | 'tablet';
interface ZenithOSProps {
  userName: string;
  userEmail: string;
}
export function ZenithOS({ userName, userEmail }: ZenithOSProps) {
  const [view, setView] = useState<ViewMode>('pipeline');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [showHud, setShowHud] = useState(true); // New state for HUD visibility
  const [searchQuery, setSearchQuery] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  // Data State
  const [data, setData] = useState<any>({
    pipeline: {
      headers: [],
      rows: []
    },
    registry: {
      headers: [],
      rows: []
    },
    history: {
      headers: [],
      rows: []
    },
    dropdowns: {},
    logs: []
  });
  const [nexusData, setNexusData] = useState({
    totalQC: 0,
    clientData: {} as Record<string, any[]>
  });
  const [hubData, setHubData] = useState<Record<string, any[]>>({});
  // UI State
  const [showForge, setShowForge] = useState(false);
  const [showNote, setShowNote] = useState<{
    isOpen: boolean;
    text: string;
    rowNum: number;
    colIdx: number;
  } | null>(null);
  const [showHub, setShowHub] = useState(false);
  const [hubView, setHubView] = useState(0);
  const [activeFolder, setActiveFolder] = useState('');
  const [showProjection, setShowProjection] = useState<{
    url: string;
    loc: string;
  } | null>(null);
  // --- Data Fetching ---
  const refreshData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const trackerData = await ZenithService.getTrackerData(userEmail);
      setData(trackerData);
      const nexus = await ZenithService.getNexusData();
      setNexusData(nexus);
      const hub = await ZenithService.getHubDirectory();
      setHubData(hub);
    } catch (e) {
      console.error('Sync Error', e);
    } finally {
      setTimeout(() => setIsSyncing(false), 800); // Min visual delay
    }
  }, [userEmail]);
  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 300000); // Auto-sync 5m
    return () => clearInterval(interval);
  }, [refreshData]);
  // --- Handlers ---
  const handleCellUpdate = async (
  rowNum: number,
  colIdx: number,
  val: string) =>
  {
    setIsSyncing(true);
    const res = await ZenithService.updateSheetCell(
      view,
      rowNum,
      colIdx,
      val,
      userName
    );
    if (res === 'Teleport') {
      // If row moved, we need a full refresh to see it gone/moved
      await refreshData();
    } else {
      // Optimistic update could go here, but full refresh is safer for consistency
      await refreshData();
    }
    setIsSyncing(false);
  };
  const handleForgeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData: any = {
      name: (form.elements.namedItem('f1') as HTMLInputElement).value,
      colB: (form.elements.namedItem('f2') as HTMLSelectElement).value,
      colC: (form.elements.namedItem('f3') as HTMLSelectElement).value,
      colD: (form.elements.namedItem('f4') as HTMLSelectElement)?.value,
      status:
      (form.elements.namedItem('f5') as HTMLSelectElement)?.value ||
      'PROCESSING',
      // Registry specific
      client: (form.elements.namedItem('f1') as HTMLInputElement).value,
      gid: (form.elements.namedItem('f2') as HTMLInputElement).value,
      qcCol: (form.elements.namedItem('f3') as HTMLInputElement).value,
      sRow: (form.elements.namedItem('fSR') as HTMLInputElement)?.value || '2',
      eRow:
      (form.elements.namedItem('fER') as HTMLInputElement)?.value || '500'
    };
    setIsSyncing(true);
    await ZenithService.createEntry(
      view as 'pipeline' | 'registry',
      formData,
      userName
    );
    setShowForge(false);
    await refreshData();
    setIsSyncing(false);
  };
  const handleDelete = async (rowNum: number) => {
    if (!confirm('ERASE_DATA_PERMANENTLY?')) return;
    setIsSyncing(true);
    await ZenithService.deleteEntry(view, rowNum, userName);
    await refreshData();
    setIsSyncing(false);
  };
  const handleNoteSave = async () => {
    if (!showNote) return;
    await handleCellUpdate(showNote.rowNum, showNote.colIdx, showNote.text);
    setShowNote(null);
  };
  // --- Render Helpers ---
  const currentSheet = data[view];
  const filteredRows = currentSheet.rows.filter((r: any) =>
  r.values.join(' ').toLowerCase().includes(searchQuery.toLowerCase())
  );
  // Grid Template Columns based on View
  const gridTemplate =
  view === 'registry' ?
  '14% 14% 14% 14% 14% 14% 10% 6%' :
  '24% 12% 12% 12% 22% 12% 6%';
  // Color Logic based on Device Mode
  const accentColor =
  deviceMode === 'tablet' ? 'text-cyber-green' : 'text-cyber-accent';
  const borderColor =
  deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-accent';
  const shadowColor =
  deviceMode === 'tablet' ?
  'shadow-[0_0_25px_#00f2ff]' :
  'shadow-[0_0_25px_#ff3131]';
  // Animation Variants
  const containerVariants = {
    hidden: {
      opacity: 0
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };
  const itemVariants = {
    hidden: {
      opacity: 0,
      y: 20
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 10
      }
    }
  };
  const sidebarVariants = {
    hidden: {
      x: -100,
      opacity: 0
    },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 50,
        damping: 15
      }
    }
  };
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={`zenith-body cyber-bg w-screen h-screen overflow-hidden flex text-white selection:bg-cyber-accent selection:text-black ${deviceMode === 'tablet' ? 'tablet-mode' : ''}`}>

      {/* --- Left Sidebar --- */}
      <motion.aside
        variants={sidebarVariants}
        className={`w-[90px] bg-black/95 border-r ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-border'} flex flex-col items-center py-12 gap-10 z-40 h-full backdrop-blur-md shrink-0 transition-all duration-300`}>

        <button
          onClick={() => setView('pipeline')}
          className={`view-btn w-[65px] py-4 border clip-cyber transition-all font-black text-[20px] hover:scale-110 active:scale-95 ${view === 'pipeline' ? `bg-cyber-accent text-black ${shadowColor}` : 'bg-cyber-card text-cyber-accent border-cyber-border'}`}>

          <Database size={24} className="mx-auto" />
        </button>
        <button
          onClick={() => setView('registry')}
          className={`view-btn w-[65px] py-4 border clip-cyber transition-all font-black text-[9px] uppercase hover:scale-110 active:scale-95 ${view === 'registry' ? `bg-cyber-accent text-black ${shadowColor}` : 'bg-cyber-card text-cyber-accent border-cyber-border'}`}>

          Reg
        </button>
        <button
          onClick={() => setView('history')}
          className={`view-btn w-[65px] py-4 border clip-cyber transition-all font-black text-[9px] uppercase hover:scale-110 active:scale-95 ${view === 'history' ? `bg-cyber-accent text-black ${shadowColor}` : 'bg-cyber-card text-cyber-accent border-cyber-border'}`}>

          HIS
        </button>

        <div
          className={`mt-auto mb-10 flex flex-col gap-5 p-2 border ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-border'} rounded-lg bg-black/50 shadow-inner`}>

          <button
            onClick={() => setDeviceMode('desktop')}
            className={`w-12 h-12 border clip-cyber font-black text-[10px] uppercase transition-all flex items-center justify-center hover:scale-110 ${deviceMode === 'desktop' ? 'bg-cyber-accent text-black shadow-[0_0_12px_#ff3131] scale-105' : 'border-cyber-border text-cyber-accent opacity-40'}`}>

            D
          </button>
          <button
            onClick={() => setDeviceMode('tablet')}
            className={`w-12 h-12 border clip-cyber font-black text-[10px] uppercase transition-all flex items-center justify-center hover:scale-110 ${deviceMode === 'tablet' ? 'bg-cyber-green text-black shadow-[0_0_20px_#00f2ff] scale-105' : 'border-cyber-border text-cyber-green opacity-40'}`}>

            T
          </button>
        </div>
      </motion.aside>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col p-6 overflow-hidden gap-6 relative z-10">
        <motion.div variants={itemVariants} className="flex gap-4">
          <div className="flex-1 relative group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ACCESS CORE TELEMETRY..."
              className={`w-full bg-[#0d0d0dcc] border ${deviceMode === 'tablet' ? 'border-cyber-green focus:border-cyber-green' : 'border-cyber-border focus:border-cyber-green'} p-4 pl-12 text-white rounded-sm text-[14px] outline-none transition-all shadow-xl font-jetbrains tracking-wider placeholder:text-gray-600 focus:shadow-[0_0_30px_rgba(0,242,255,0.2)]`} />

            <Search
              className="absolute left-4 top-4.5 text-gray-500 group-hover:text-white transition-colors"
              size={18} />

          </div>

          {/* HUD Toggle for Tablet Mode */}
          {deviceMode === 'tablet' &&
          <motion.button
            initial={{
              scale: 0
            }}
            animate={{
              scale: 1
            }}
            onClick={() => setShowHud(!showHud)}
            className="bg-cyber-orange text-black border border-cyber-orange px-6 py-2 text-[11px] font-black hover:bg-black hover:text-cyber-orange transition-all clip-cyber uppercase tracking-[0.1em] shadow-[0_0_15px_#ff5f00] flex items-center gap-2 hover:shadow-[0_0_30px_#ff5f00]">

              {showHud ? <EyeOff size={14} /> : <Eye size={14} />} HUD
            </motion.button>
          }

          <motion.button
            whileHover={{
              scale: 1.05
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={() => setShowForge(true)}
            className="bg-[#111] text-cyber-accent border border-cyber-border px-10 py-2 text-[11px] font-black hover:bg-cyber-accent hover:text-black transition-all clip-cyber uppercase tracking-[0.1em] shadow-lg flex items-center gap-2 hover:shadow-[0_0_20px_#ff3131]">

            <Plus size={14} /> FORGE
          </motion.button>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className={`flex-1 bg-black/60 backdrop-blur-2xl border ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-border'} rounded-lg overflow-hidden flex flex-col shadow-2xl relative`}>

          {/* Scanning Line Effect */}
          <div className="absolute inset-0 bg-scan-gradient opacity-10 animate-scan-sweep pointer-events-none" />

          <div className="flex-1 overflow-auto custom-scrollbar">
            <div className="min-w-[1000px]">
              {/* Header */}
              <div
                className={`sticky top-0 bg-[#0b0b0b] z-20 border-b-2 ${deviceMode === 'tablet' ? 'border-cyber-green/30' : 'border-cyber-accent/30'} shadow-xl grid`}
                style={{
                  gridTemplateColumns: gridTemplate
                }}>

                {currentSheet.headers.map((h: string, i: number) =>
                <div
                  key={i}
                  className="p-5 text-left text-gray-500 uppercase font-black tracking-[0.2em] text-[11px] font-mono">

                    {h}
                  </div>
                )}
                <div
                  className={`p-5 text-center font-black text-[11px] ${accentColor}`}>

                  ACT
                </div>
              </div>

              {/* Rows */}
              <motion.div variants={containerVariants}>
                {filteredRows.map((row: any) =>
                <motion.div
                  key={row.rowNum}
                  variants={itemVariants}
                  className="hover:bg-white/5 transition-all group grid border-b border-white/5 items-center min-h-[65px] relative overflow-hidden"
                  style={{
                    gridTemplateColumns: gridTemplate
                  }}>

                    {/* Hover Highlight Bar */}
                    <div
                    className={`absolute left-0 top-0 bottom-0 w-1 ${deviceMode === 'tablet' ? 'bg-cyber-green' : 'bg-cyber-accent'} opacity-0 group-hover:opacity-100 transition-opacity`} />


                    {/* Name Column (Badge) */}
                    <div className="p-4 flex items-center gap-6 font-black truncate">
                      <div
                      className={`w-11 h-11 rounded-full border-2 ${deviceMode === 'tablet' ? 'border-cyber-green text-cyber-green bg-cyber-green/10' : 'border-cyber-green text-cyber-green bg-cyber-green/10'} flex items-center justify-center font-jetbrains font-black shadow-[0_0_15px_rgba(0,242,255,0.4)] shrink-0 group-hover:scale-110 transition-transform`}>

                        {row.values[0].charAt(0)}
                      </div>
                      <span className="font-inter font-extrabold tracking-widest text-[13px] group-hover:text-white transition-colors">
                        {row.values[0]}
                      </span>
                    </div>

                    {/* Other Columns */}
                    {row.values.slice(1).map((val: string, i: number) => {
                    const realColIdx = i + 1; // 0 is Name
                    // Dropdowns
                    if (
                    (view === 'pipeline' || view === 'history') &&
                    [1, 2, 3, 5].includes(realColIdx))
                    {
                      let opts = [];
                      if (realColIdx === 1) opts = data.dropdowns.colB;else
                      if (realColIdx === 2) opts = data.dropdowns.colC;else
                      if (realColIdx === 3) opts = data.dropdowns.colD;else
                      if (realColIdx === 5) opts = data.dropdowns.binary;
                      return (
                        <div key={i} className="p-2">
                            <select
                            value={val}
                            onChange={(e) =>
                            handleCellUpdate(
                              row.rowNum,
                              realColIdx,
                              e.target.value
                            )
                            }
                            className={`bg-[#0c0c0c] border ${deviceMode === 'tablet' ? 'border-cyber-green/40 text-cyber-green' : 'border-cyber-accent/40 text-cyber-accent'} text-[10px] p-2 rounded-full uppercase font-black cursor-pointer w-full font-mono outline-none shadow-md hover:border-white transition-colors`}>

                              {opts?.map((o: string) =>
                            <option key={o} value={o}>
                                  {o}
                                </option>
                            )}
                            </select>
                          </div>);

                    }
                    // Notes (Intense Glow)
                    if (
                    realColIdx === 4 && (
                    view === 'pipeline' || view === 'history'))
                    {
                      return (
                        <div
                          key={i}
                          className="p-4 text-gray-300 font-mono truncate cursor-pointer"
                          onClick={() =>
                          setShowNote({
                            isOpen: true,
                            text: val,
                            rowNum: row.rowNum,
                            colIdx: realColIdx
                          })
                          }>

                            <span
                            className={`transition-all hover:opacity-100 opacity-80 ${view === 'history' ? 'history-yellow-glow' : 'notes-underglow'}`}>

                              {val || '...'}
                            </span>
                          </div>);

                    }
                    // Default Text
                    return (
                      <div
                        key={i}
                        className="p-4 text-gray-300 font-mono truncate text-[12px]">

                          {val}
                        </div>);

                  })}

                    <div className="p-4 text-center">
                      <button
                      onClick={() => handleDelete(row.rowNum)}
                      className={`${accentColor} opacity-40 hover:opacity-100 hover:scale-125 transition-all font-black`}>

                        ✕
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* --- Right Sidebar (HUD) --- */}
      <AnimatePresence>
        {showHud &&
        <motion.aside
          initial={{
            width: 0,
            opacity: 0,
            x: 100
          }}
          animate={{
            width: deviceMode === 'tablet' ? 260 : 360,
            opacity: 1,
            x: 0
          }}
          exit={{
            width: 0,
            opacity: 0,
            x: 100
          }}
          transition={{
            type: 'spring',
            stiffness: 60,
            damping: 15
          }}
          className={`bg-black/60 border-l ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-border'} backdrop-blur-xl flex flex-col h-full overflow-hidden shrink-0 shadow-2xl z-20`}>

            {/* QC Counter */}
            <div className="p-6 shrink-0">
              <div
              className={`bg-cyber-card border-[2.5px] ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-accent'} p-6 text-right relative overflow-hidden shadow-xl group transition-all hover:scale-[1.02]`}>

                <div className="flex justify-between items-start mb-4">
                  <button
                  onClick={refreshData}
                  className={`${accentColor} hover:text-white transition-all ${isSyncing ? 'animate-spin' : 'hover:rotate-180'}`}>

                    <RefreshCw size={24} />
                  </button>
                  <div className="flex flex-col items-end">
                    <p className="text-[10px] opacity-40 font-mono uppercase font-black tracking-widest">
                      Sync: ACTIVE
                    </p>
                    <p className="text-[10px] text-cyber-green font-black tracking-[0.2em] mt-2 uppercase font-mono animate-nexus-pulse">
                      NEXUS_CONNECTED
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center mt-4">
                  <h1
                  className={`font-jetbrains ${accentColor} text-[85px] leading-[0.8] animate-qc-flicker`}
                  style={{
                    textShadow:
                    deviceMode === 'tablet' ?
                    '0 0 20px rgba(0, 242, 255, 0.9)' :
                    '0 0 20px rgba(255, 49, 49, 0.9)'
                  }}>

                    {nexusData.totalQC}
                  </h1>
                  <div
                  className={`${accentColor} text-[11px] font-black tracking-[0.3em] mt-2 uppercase font-jetbrains opacity-80`}>

                    TOTAL READY FOR QC
                  </div>
                </div>
              </div>
            </div>

            {/* Shards List */}
            <div className="flex flex-col shrink-0 flex-1 overflow-y-auto custom-scrollbar px-3 gap-1">
              <AnimatePresence>
                {Object.entries(nexusData.clientData).map(
                ([client, items], idx) =>
                <ShardItem
                  key={client}
                  client={client}
                  items={items}
                  index={idx}
                  onProject={(url, loc) =>
                  setShowProjection({
                    url,
                    loc
                  })
                  } />


              )}
              </AnimatePresence>
            </div>

            {/* Project Hub Button */}
            <motion.button
            whileHover={{
              scale: 1.05
            }}
            whileTap={{
              scale: 0.95
            }}
            onClick={() => setShowHub(true)}
            className="mx-6 my-4 bg-cyber-green text-black p-6 font-black text-center hover:bg-white transition-all flex items-center justify-center gap-4 clip-cyber-card shrink-0 uppercase tracking-[0.2em] font-mono text-xs shadow-xl">

              <Monitor size={16} /> PROJECT HUB
            </motion.button>

            {/* Logs Terminal */}
            <div
            className={`flex-1 flex flex-col bg-black/95 border ${deviceMode === 'tablet' ? 'border-cyber-green' : 'border-cyber-border'} min-h-[250px] mx-6 mb-6 overflow-hidden rounded-sm shadow-inner relative`}>

              <div className="p-4 text-cyber-green font-mono text-[10px] border-b border-white/10 sticky top-0 bg-black z-10 uppercase tracking-widest font-black">
                &gt; LOGS_LIVE_FEED
              </div>
              <div className="flex-1 overflow-y-auto p-6 font-jetbrains text-[11px] leading-relaxed custom-scrollbar">
                <AnimatePresence>
                  {data.logs.map((log: string[], i: number) =>
                <motion.div
                  key={i}
                  initial={{
                    opacity: 0,
                    x: -20
                  }}
                  animate={{
                    opacity: 1,
                    x: 0
                  }}
                  transition={{
                    delay: i * 0.05
                  }}
                  className={`mb-4 border-l-4 ${deviceMode === 'tablet' ? 'border-cyber-green/40' : 'border-cyber-accent/40'} pl-5`}>

                      <span className="text-cyber-green font-black">
                        {log[0]}
                      </span>
                      <span
                    className={`${accentColor} font-black mx-2 uppercase tracking-tighter`}>

                        {log[1]}
                      </span>
                      :<span className="text-white/80 ml-1">{log[2]}</span>
                    </motion.div>
                )}
                </AnimatePresence>
              </div>
            </div>
          </motion.aside>
        }
      </AnimatePresence>

      {/* --- Modals --- */}

      {/* Note Editor */}
      <AnimatePresence>
        {showNote &&
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.9
          }}
          animate={{
            opacity: 1,
            scale: 1
          }}
          exit={{
            opacity: 0,
            scale: 0.9
          }}
          className="fixed inset-0 bg-black/90 backdrop-blur-md z-[2000] flex items-center justify-center">

            <div
            className={`bg-[#0c0c0c] border-2 p-10 w-[600px] shadow-[0_0_50px_rgba(255,49,49,0.3)] ${view === 'history' ? 'border-cyber-yellow shadow-yellow-900/40' : 'border-cyber-accent'}`}>

              <h2
              className={`font-black text-2xl mb-8 uppercase tracking-[0.3em] font-mono border-b pb-4 ${view === 'history' ? 'text-cyber-yellow border-cyber-yellow' : 'text-cyber-accent border-cyber-accent'}`}>

                &gt;&gt; Note_Edit_Handshake
              </h2>
              <textarea
              value={showNote.text}
              onChange={(e) =>
              setShowNote({
                ...showNote,
                text: e.target.value
              })
              }
              className={`w-full h-80 bg-black border p-6 font-mono outline-none focus:border-white mb-8 text-sm leading-relaxed ${view === 'history' ? 'text-cyber-yellow border-cyber-yellow' : 'text-cyber-green border-cyber-accent'}`} />

              <div className="grid grid-cols-2 gap-6">
                <button
                onClick={handleNoteSave}
                className="bg-cyber-accent text-black p-5 font-black uppercase tracking-widest hover:bg-white transition-all shadow-lg hover:scale-105 active:scale-95">

                  COMMIT_SAVE
                </button>
                <button
                onClick={() => setShowNote(null)}
                className="border border-cyber-accent text-cyber-accent p-5 font-black uppercase hover:bg-cyber-accent hover:text-black transition-all hover:scale-105 active:scale-95">

                  ABORT_X
                </button>
              </div>
            </div>
          </motion.div>
        }
      </AnimatePresence>

      {/* Forge Modal */}
      <AnimatePresence>
        {showForge &&
        <motion.div
          initial={{
            opacity: 0,
            y: 50
          }}
          animate={{
            opacity: 1,
            y: 0
          }}
          exit={{
            opacity: 0,
            y: 50
          }}
          className="fixed inset-0 bg-black/95 backdrop-blur-md z-[1000] flex items-center justify-center p-6">

            <div className="bg-[#0c0c0c] border-2 border-cyber-green shadow-[0_0_60px_rgba(0,242,255,0.8)] p-10 w-[750px] relative animate-forge-pulse">
              <div className="absolute top-0 left-0 w-full h-1 bg-cyber-green animate-pulse"></div>
              <h2 className="text-cyber-green text-4xl font-black mb-10 uppercase tracking-[0.4em] text-center font-mono">
                Note_Forge_Session
              </h2>

              <form
              onSubmit={handleForgeSubmit}
              className="flex flex-col gap-6">

                {view === 'pipeline' ?
              <>
                    <input
                  name="f1"
                  placeholder="ENTRY_NAME_ID"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all focus:shadow-[0_0_15px_rgba(0,242,255,0.3)]"
                  required />

                    <select
                  name="f2"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all">

                      <option value="">SELECT_CLIENT</option>
                      {data.dropdowns.colB?.map((o: string) =>
                  <option key={o} value={o}>
                          {o}
                        </option>
                  )}
                    </select>
                    <select
                  name="f3"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all">

                      <option value="">SELECT_DEPOT</option>
                      {data.dropdowns.colC?.map((o: string) =>
                  <option key={o} value={o}>
                          {o}
                        </option>
                  )}
                    </select>
                    <select
                  name="f4"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all">

                      <option value="">APPLICATION_STAGE</option>
                      {data.dropdowns.colD?.map((o: string) =>
                  <option key={o} value={o}>
                          {o}
                        </option>
                  )}
                    </select>
                    <select
                  name="f5"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all">

                      <option value="PROCESSING">PROCESSING</option>
                      <option value="DONE">DONE</option>
                    </select>
                  </> :

              <>
                    <input
                  name="f1"
                  placeholder="CLIENT_REG_ID"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all"
                  required />

                    <input
                  name="f2"
                  placeholder="GID_MAP"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all"
                  required />

                    <input
                  name="f3"
                  placeholder="QC_COLUMN"
                  className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all"
                  required />

                    <div className="flex gap-4">
                      <input
                    name="fSR"
                    placeholder="START_ROW"
                    className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all" />

                      <input
                    name="fER"
                    placeholder="END_ROW"
                    className="w-full bg-black border border-cyber-green/40 text-cyber-green p-4 font-jetbrains outline-none focus:border-cyber-green transition-all" />

                    </div>
                  </>
              }

                <button
                type="submit"
                className="w-full mt-10 bg-cyber-green text-black p-6 font-black hover:bg-white transition-all uppercase font-mono shadow-[0_0_30px_rgba(0,242,255,0.6)] hover:scale-[1.02] active:scale-[0.98]">

                  COMMIT_TRANSACTION
                </button>
              </form>

              <button
              onClick={() => setShowForge(false)}
              className="w-full text-center text-cyber-accent text-[12px] mt-8 hover:text-white cursor-pointer font-black uppercase tracking-[0.4em] opacity-60 hover:opacity-100 transition-opacity">

                ABORT_INIT
              </button>
            </div>
          </motion.div>
        }
      </AnimatePresence>

      {/* Project Hub */}
      <AnimatePresence>
        {showHub &&
        <motion.div
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 1
          }}
          exit={{
            opacity: 0
          }}
          className="fixed inset-0 bg-black z-[150] overflow-hidden">

            <div
            className="flex w-[300%] h-full transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]"
            style={{
              transform: `translateX(-${hubView * 33.33}%)`
            }}>

              {/* Pane 1 */}
              <div className="w-1/3 h-full p-20 flex flex-col border-r border-white/5">
                <h1 className="text-5xl font-black text-white mb-12 uppercase font-mono tracking-tighter border-b-2 border-cyber-accent pb-4 w-fit">
                  Nexus_Directory
                </h1>
                <div className="flex flex-wrap gap-8">
                  {Object.keys(hubData).map((folder) =>
                <motion.div
                  whileHover={{
                    scale: 1.05,
                    y: -5
                  }}
                  key={folder}
                  onClick={() => {
                    setActiveFolder(folder);
                    setHubView(1);
                  }}
                  className="w-[175px] h-[175px] bg-cyber-card flex flex-col items-center justify-center gap-2 cursor-pointer transition-all clip-cyber-card border border-white/5 hover:border-cyber-green hover:shadow-2xl group">

                      <Folder
                    size={48}
                    className="opacity-70 group-hover:opacity-100 transition-all text-white" />

                      <span className="text-cyber-accent font-black uppercase text-[10px] mt-4 tracking-[0.4em]">
                        {folder}
                      </span>
                    </motion.div>
                )}
                </div>
                <button
                onClick={() => setShowHub(false)}
                className="mt-auto text-cyber-accent hover:text-white uppercase tracking-[0.4em] text-sm text-left font-mono font-black pt-6">

                  DISCONNECT
                </button>
              </div>
              {/* Pane 2 */}
              <div className="w-1/3 h-full p-20 flex flex-col bg-[#0a0a0a]">
                <button
                onClick={() => setHubView(0)}
                className="text-cyber-green mb-10 text-sm uppercase font-mono font-black tracking-widest hover:text-white transition-colors flex items-center gap-2">

                  <ArrowLeft size={16} /> RETURN
                </button>
                <h2 className="text-2xl font-black text-white mb-8 uppercase font-mono tracking-widest">
                  /{activeFolder}
                </h2>
                <div className="flex flex-col gap-4 overflow-y-auto pr-6 custom-scrollbar">
                  {hubData[activeFolder]?.map((file: any, i: number) =>
                <motion.div
                  initial={{
                    opacity: 0,
                    x: -20
                  }}
                  animate={{
                    opacity: 1,
                    x: 0
                  }}
                  transition={{
                    delay: i * 0.05
                  }}
                  key={i}
                  onClick={() => {
                    setShowProjection({
                      url: file.link,
                      loc: file.name
                    });
                    setShowHub(false);
                  }}
                  className="p-6 bg-white/5 hover:bg-white/10 cursor-pointer text-[12px] font-mono transition-all rounded-lg flex items-center gap-6 group border-l-8 border-transparent hover:border-cyber-green shadow-xl">

                      <FileText
                    size={24}
                    className="text-gray-400 group-hover:text-white" />

                      <span className="text-white font-black uppercase tracking-[0.2em]">
                        {file.name}
                      </span>
                    </motion.div>
                )}
                </div>
              </div>
            </div>
          </motion.div>
        }
      </AnimatePresence>

      {/* Projection Modal */}
      <AnimatePresence>
        {showProjection &&
        <motion.div
          initial={{
            opacity: 0
          }}
          animate={{
            opacity: 1
          }}
          exit={{
            opacity: 0
          }}
          className="fixed inset-0 bg-black/98 z-[200] p-12 flex items-center justify-center">

            <div className="w-full h-full bg-black border-4 border-cyber-accent flex flex-col relative shadow-2xl clip-modal">
              <div className="flex justify-between items-center p-8 bg-cyber-card border-b-2">
                <span className="text-cyber-green font-black tracking-[5px] text-2xl animate-pulse uppercase font-mono">
                  Projection_Handshake: {showProjection.loc}
                </span>
                <button
                onClick={() => setShowProjection(null)}
                className="bg-cyber-accent text-black font-black px-12 py-4 hover:bg-white transition-all uppercase font-mono tracking-widest shadow-lg hover:scale-105">

                  CLOSE_X
                </button>
              </div>
              <iframe
              src={showProjection.url}
              className="flex-1 bg-white border-none opacity-90 transition-all duration-700" />

            </div>
          </motion.div>
        }
      </AnimatePresence>
    </motion.div>);

}
function ShardItem({
  client,
  items,
  index,
  onProject





}: {client: string;items: any[];index: number;onProject: (url: string, loc: string) => void;}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20
      }}
      animate={{
        opacity: 1,
        x: 0
      }}
      transition={{
        delay: index * 0.1
      }}
      className="mb-2">

      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center p-4 bg-cyber-green/5 border-l-[5px] border-cyber-green cursor-pointer hover:bg-cyber-green/10 transition-colors">

        <span className="text-cyber-green font-black tracking-widest font-jetbrains">
          {client}
        </span>
        <span className="text-[10px] text-cyber-green font-mono font-black border border-cyber-green/40 px-2 py-0.5 bg-cyber-green/5">
          {items.length}_A
        </span>
      </div>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? 'auto' : 0
        }}
        className="overflow-hidden">

        <div className="bg-black/60 py-4 border-l-4 border-cyber-green/30 ml-2 shadow-inner">
          {items.map((item, i) =>
          <div
            key={i}
            onClick={() => onProject(item.url, item.loc)}
            className="hover:notes-underglow font-black transition-all p-2 pl-4 cursor-pointer text-cyber-green text-[10px] flex items-center">

              <span className="animate-nexus-pulse mr-3">📍</span>
              {item.loc} / QC_{item.qc}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>);

}