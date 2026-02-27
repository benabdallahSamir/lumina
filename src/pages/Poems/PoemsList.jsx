import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit3, PenTool, AlignCenter, List, AlignJustify, Type } from "lucide-react";
import { Button } from "../../components/Button";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";

export const PoemsList = () => {
  const [poems, setPoems] = useState([]);
  const [showEditor, setShowEditor] = useState(false);
  const [currentPoem, setCurrentPoem] = useState({ id: null, title: "", content: "", type: "", meter: "", category: "", isVerseMode: true, verses: [{ sadr: "", ajuz: "" }], fontSize: 18 });
  const [activeTab, setActiveTab] = useState("editor"); // "editor" or "preview"
  const [filters, setFilters] = useState({ type: "", meter: "", category: "" });

  const loadPoems = async () => {
    const data = await db.read();
    if (data) setPoems(data.poems || []);
  };

  useEffect(() => {
    loadPoems();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    });

    if (result.isConfirmed) {
      const data = await db.read();
      if (data) {
        data.poems = data.poems.filter(p => p.id !== id);
        // Remove mentions in diaries
        data.diaries = data.diaries.map(d => ({
          ...d,
          poemMentions: d.poemMentions?.filter(pId => pId !== id) || []
        }));
        await db.write(data);
        loadPoems();
        Swal.fire("Deleted!", "Your poem has been deleted.", "success");
      }
    }
  };

  const handleSave = async () => {
     if (!currentPoem.title.trim()) return;
     
     const data = await db.read();
     if (!data) return;

     const poemToSave = {
       ...currentPoem,
       type: currentPoem.type?.trim() || "",
       meter: currentPoem.meter?.trim() || "",
        category: currentPoem.category?.trim() || "",
        fontSize: currentPoem.fontSize || 18,
        content: currentPoem.isVerseMode ? "" : currentPoem.content,
       verses: currentPoem.isVerseMode ? currentPoem.verses.filter(v => v.sadr.trim() || v.ajuz.trim()) : []
     };

     if (currentPoem.id) {
       // Edit
       const index = data.poems.findIndex(p => p.id === currentPoem.id);
       if (index !== -1) {
         data.poems[index] = { ...poemToSave, updatedAt: new Date().toISOString() };
       }
     } else {
       // Create
       data.poems.push({ 
         ...poemToSave, 
         id: uuidv4(), 
         createdAt: new Date().toISOString() 
       });
     }
     
     await db.write(data);
     loadPoems();
     setShowEditor(false);
     setCurrentPoem({ id: null, title: "", content: "", type: "", meter: "", category: "", isVerseMode: true, verses: [{ sadr: "", ajuz: "" }], fontSize: 18 });
  };

  const openEditor = (poem = { id: null, title: "", content: "", type: "", meter: "", category: "", isVerseMode: true, verses: [], fontSize: 18 }) => {
    setCurrentPoem({
      id: poem.id || null,
      title: poem.title || "",
      content: poem.content || "",
      type: poem.type || "",
      meter: poem.meter || "",
      category: poem.category || "",
      isVerseMode: poem.id ? (poem.isVerseMode ?? false) : true,
      verses: poem.verses?.length > 0 ? poem.verses.map(v => ({ ...v })) : [{ sadr: "", ajuz: "" }],
      fontSize: poem.fontSize || 18
    });
    setActiveTab("editor");
    setShowEditor(true);
  };

  const addVerse = () => {
    setCurrentPoem({
      ...currentPoem,
      verses: [...currentPoem.verses, { sadr: "", ajuz: "" }]
    });
  };

  const insertVerse = (index) => {
    const newVerses = [...currentPoem.verses];
    newVerses.splice(index + 1, 0, { sadr: "", ajuz: "" });
    setCurrentPoem({
      ...currentPoem,
      verses: newVerses
    });
  };

  const updateVerse = (index, field, value) => {
    const newVerses = [...currentPoem.verses];
    newVerses[index][field] = value;
    setCurrentPoem({ ...currentPoem, verses: newVerses });
  };

  const removeVerse = (index) => {
    const newVerses = currentPoem.verses.filter((_, i) => i !== index);
    setCurrentPoem({ ...currentPoem, verses: newVerses.length > 0 ? newVerses : [{ sadr: "", ajuz: "" }] });
  };

  const uniqueTypes = [...new Set(poems.map(p => p.type).filter(Boolean))];
  const uniqueMeters = [...new Set(poems.map(p => p.meter).filter(Boolean))];
  const uniqueCategories = [...new Set(poems.map(p => p.category).filter(Boolean))];

  const filteredPoems = poems.filter(poem => {
    return (
      (!filters.type || poem.type === filters.type) &&
      (!filters.meter || poem.meter === filters.meter) &&
      (!filters.category || poem.category === filters.category)
    );
  });

  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-theme-main mb-2">Poems</h1>
          <p className="text-theme-muted">Express your soul</p>
        </div>
        <Button onClick={() => openEditor()} className="flex items-center gap-2">
          <Plus size={20} /> New Poem
        </Button>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-8 bg-theme-sidebar p-4 rounded-2xl shadow-sm border border-theme-base">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-theme-muted uppercase mb-1 ml-1">Type</label>
          <select 
            className="w-full p-2 bg-theme-accent/50 border border-theme-base rounded-lg outline-none focus:ring-2 focus:ring-theme-primary/20 text-theme-main"
            value={filters.type}
            onChange={e => setFilters({...filters, type: e.target.value})}
          >
            <option value="" className="bg-theme-sidebar text-theme-main">All Types</option>
            {uniqueTypes.map(t => <option key={t} value={t} className="bg-theme-sidebar text-theme-main">{t}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-theme-muted uppercase mb-1 ml-1">Meter (بحر)</label>
          <select 
            className="w-full p-2 bg-theme-accent/50 border border-theme-base rounded-lg outline-none focus:ring-2 focus:ring-theme-primary/20 text-theme-main"
            value={filters.meter}
            onChange={e => setFilters({...filters, meter: e.target.value})}
          >
            <option value="" className="bg-theme-sidebar text-theme-main">All Meters</option>
            {uniqueMeters.map(m => <option key={m} value={m} className="bg-theme-sidebar text-theme-main">{m}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-theme-muted uppercase mb-1 ml-1">Category</label>
          <select 
            className="w-full p-2 bg-theme-accent/50 border border-theme-base rounded-lg outline-none focus:ring-2 focus:ring-theme-primary/20 text-theme-main"
            value={filters.category}
            onChange={e => setFilters({...filters, category: e.target.value})}
          >
            <option value="" className="bg-theme-sidebar text-theme-main">All Categories</option>
            {uniqueCategories.map(c => <option key={c} value={c} className="bg-theme-sidebar text-theme-main">{c}</option>)}
          </select>
        </div>
        {(filters.type || filters.meter || filters.category) && (
          <div className="flex items-end">
            <Button variant="ghost" onClick={() => setFilters({ type: "", meter: "", category: "" })} className="text-gray-400 hover:text-red-500">
              Clear
            </Button>
          </div>
        )}
      </div>
      
      {/* Editor Modal Overlay */}
      <AnimatePresence>
        {showEditor && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }} 
              animate={{ scale: 1 }} 
              exit={{ scale: 0.95 }}
              className="bg-theme-sidebar rounded-2xl w-full max-w-3xl p-6 shadow-xl max-h-[90vh] overflow-y-auto border border-theme-base"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-theme-main">{currentPoem.id ? "Edit Poem" : "Write a Poem"}</h2>
                <div className="flex bg-theme-accent/50 p-1 rounded-xl">
                  <button 
                    onClick={() => setActiveTab("editor")}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === "editor" ? "bg-theme-sidebar shadow-sm text-theme-primary" : "text-theme-muted hover:text-theme-main"}`}
                  >
                    <Edit3 size={14} /> Editor
                  </button>
                  <button 
                    onClick={() => setActiveTab("preview")}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === "preview" ? "bg-theme-sidebar shadow-sm text-theme-primary" : "text-theme-muted hover:text-theme-main"}`}
                  >
                    <AlignCenter size={14} /> Preview
                  </button>
                </div>
              </div>
              <input 
                className="w-full text-xl font-bold mb-4 p-2 bg-transparent border-b border-theme-base outline-none text-theme-main" 
                placeholder="Title..."
                value={currentPoem.title}
                onChange={e => setCurrentPoem({...currentPoem, title: e.target.value})}
              />

              <div className="flex flex-wrap items-center gap-6 mb-6 bg-theme-accent/30 p-4 rounded-2xl border border-theme-base">
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-[10px] font-bold text-theme-muted uppercase mb-1 ml-1 tracking-wider text-left">Type</label>
                  <input 
                    list="poem-types"
                    className="w-full p-2 bg-theme-sidebar border border-theme-base rounded-xl outline-none focus:ring-2 focus:ring-theme-primary/20 text-sm text-theme-main"
                    placeholder="e.g. Vertical"
                    value={currentPoem.type}
                    onChange={e => setCurrentPoem({...currentPoem, type: e.target.value})}
                  />
                  <datalist id="poem-types">
                    {uniqueTypes.map(t => <option key={t} value={t} />)}
                  </datalist>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-[10px] font-bold text-theme-muted uppercase mb-1 ml-1 tracking-wider text-left">Meter (بحر)</label>
                  <input 
                    list="poem-meters"
                    className="w-full p-2 bg-theme-sidebar border border-theme-base rounded-xl outline-none focus:ring-2 focus:ring-theme-primary/20 text-sm text-theme-main"
                    placeholder="e.g. Al-Tawil"
                    value={currentPoem.meter}
                    onChange={e => setCurrentPoem({...currentPoem, meter: e.target.value})}
                  />
                  <datalist id="poem-meters">
                    {uniqueMeters.map(m => <option key={m} value={m} />)}
                  </datalist>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-[10px] font-bold text-theme-muted uppercase mb-1 ml-1 tracking-wider text-left">Category</label>
                  <input 
                    list="poem-categories"
                    className="w-full p-2 bg-theme-sidebar border border-theme-base rounded-xl outline-none focus:ring-2 focus:ring-theme-primary/20 text-sm text-theme-main"
                    placeholder="e.g. Love"
                    value={currentPoem.category}
                    onChange={e => setCurrentPoem({...currentPoem, category: e.target.value})}
                  />
                  <datalist id="poem-categories">
                    {uniqueCategories.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
                <div className="flex-[0.5] min-w-[120px]">
                  <div className="flex items-center justify-between mb-1 ml-1">
                    <label className="block text-[10px] font-bold text-theme-muted uppercase tracking-wider text-left">Size</label>
                    <span className="text-[10px] font-bold text-theme-primary">{currentPoem.fontSize}px</span>
                  </div>
                  <div className="flex items-center gap-2 bg-theme-sidebar p-2 rounded-xl border border-theme-base">
                    <Type size={14} className="text-theme-muted" />
                    <input 
                      type="range"
                      min="12"
                      max="48"
                      step="2"
                      className="w-full h-1.5 bg-theme-accent rounded-lg appearance-none cursor-pointer accent-theme-primary"
                      value={currentPoem.fontSize}
                      onChange={e => setCurrentPoem({...currentPoem, fontSize: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
              </div>

              {activeTab === "editor" ? (
                <div className="space-y-3 mb-4">
                  <div className="grid grid-cols-[1fr,1fr,40px] gap-4 px-2">
                    <label className="text-xs font-semibold text-gray-400 uppercase text-center">Sadr (صدر)</label>
                    <label className="text-xs font-semibold text-gray-400 uppercase text-center">Ajuz (عجز)</label>
                    <span></span>
                  </div>
                  <div className="space-y-0">
                    {currentPoem.verses.map((verse, index) => (
                      <div key={index}>
                        <div className="grid grid-cols-[1fr,1fr,40px] gap-2 items-center group/row">
                          <input 
                            className="p-1 px-3 bg-transparent border-b border-transparent border-dashed hover:border-gray-200 focus:border-blue-300 focus:bg-white/50 rounded-lg outline-none text-right transition-all duration-300 placeholder:text-gray-200"
                            style={{ fontSize: `${currentPoem.fontSize}px` }}
                            placeholder="صدر البيت..."
                            value={verse.sadr}
                            onChange={e => updateVerse(index, "sadr", e.target.value)}
                            dir="rtl"
                          />
                          <input 
                            className="p-1 px-3 bg-transparent border-b border-transparent border-dashed hover:border-gray-200 focus:border-blue-300 focus:bg-white/50 rounded-lg outline-none text-right transition-all duration-300 placeholder:text-gray-200"
                            style={{ fontSize: `${currentPoem.fontSize}px` }}
                            placeholder="عجز البيت..."
                            value={verse.ajuz}
                            onChange={e => updateVerse(index, "ajuz", e.target.value)}
                            dir="rtl"
                          />
                          <div className="flex flex-col items-center">
                            <button 
                              onClick={() => removeVerse(index)}
                              className="p-2 text-theme-muted hover:text-red-500 transition-colors"
                              title="Remove Verse"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        {index < currentPoem.verses.length - 1 && (
                          <div className="relative h-4 flex items-center justify-center group/insert">
                            <div className="absolute inset-x-0 h-px bg-theme-base opacity-0 group-hover/insert:opacity-100 transition-opacity"></div>
                            <button 
                              onClick={() => insertVerse(index)}
                              className="relative z-10 p-1 bg-theme-sidebar border border-theme-base rounded-full text-theme-muted hover:text-theme-primary hover:border-theme-primary/30 opacity-0 group-hover/insert:opacity-100 transition-all scale-75 hover:scale-100"
                              title="Insert Verse"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button 
                    variant="ghost" 
                    onClick={addVerse} 
                    className="w-full border-2 border-dashed border-gray-100 text-gray-400 hover:border-blue-100 hover:text-blue-500 py-3"
                  >
                    <Plus size={18} className="mr-2" /> Add Verse
                  </Button>
                </div>
              ) : (
                <div 
                  className="w-full h-64 p-4 border border-theme-base rounded-2xl bg-theme-accent/30 overflow-y-auto font-serif leading-loose text-center text-theme-main"
                  style={{ fontSize: `${currentPoem.fontSize}px` }}
                  dir="rtl"
                >
                  {currentPoem.verses.filter(v => v.sadr.trim() || v.ajuz.trim()).length > 0 ? (
                    currentPoem.verses.map((v, i) => (
                      <div key={i} className="mb-4 flex justify-center gap-8 whitespace-pre-wrap">
                        <span className="flex-1 text-left">{v.sadr}</span>
                        <span className="flex-1 text-right">{v.ajuz}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-theme-muted italic flex items-center justify-center h-full">
                      Start writing in the editor to see the preview here...
                    </div>
                  )}
                  {currentPoem.content && !currentPoem.verses.length && (
                    <p className="whitespace-pre-wrap">{currentPoem.content}</p>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-3 mt-4">
                <Button variant="ghost" onClick={() => setShowEditor(false)}>Cancel</Button>
                <Button onClick={handleSave}>Save Poem</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPoems.map(poem => (
          <motion.div 
            key={poem.id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-theme-sidebar p-6 rounded-2xl shadow-sm border border-theme-base hover:shadow-md transition-shadow group relative flex flex-col h-full"
          >
            <div className="mb-4">
              <h3 className="text-xl font-bold text-theme-main mb-2">{poem.title}</h3>
              <div className="flex flex-wrap gap-2 items-center">
                {poem.type && (
                  <span className="px-2 py-0.5 bg-theme-primary/10 text-theme-primary text-[10px] font-bold rounded-full uppercase">
                    {poem.type}
                  </span>
                )}
                {poem.category && (
                  <span className="px-2 py-0.5 bg-purple-500/10 text-purple-600 text-[10px] font-bold rounded-full uppercase">
                    {poem.category}
                  </span>
                )}
                {poem.meter && (
                  <span className="text-xs text-amber-600 font-medium whitespace-nowrap">
                    بحر: {poem.meter}
                  </span>
                )}
              </div>
            </div>

            {poem.isVerseMode ? (
              <div className="space-y-2 mb-4 font-serif text-theme-main flex-grow overflow-hidden">
                {poem.verses?.slice(0, 4).map((verse, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-4 text-sm border-b border-theme-base pb-1 last:border-0 whitespace-pre-wrap" dir="rtl">
                    <div className="text-right truncate">{verse.sadr}</div>
                    <div className="text-right truncate">{verse.ajuz}</div>
                  </div>
                ))}
                {poem.verses?.length > 4 && <div className="text-center text-xs text-theme-muted italic">... {poem.verses.length - 4} more verses</div>}
              </div>
            ) : (
              <p className="text-theme-muted line-clamp-4 font-serif mb-4 whitespace-pre-wrap flex-grow" dir="rtl">
                {poem.content}
              </p>
            )}
            <div className="flex justify-between items-center text-sm text-theme-muted mt-auto">
               <span>{new Date(poem.createdAt).toLocaleDateString()}</span>
               <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onClick={() => openEditor(poem)} className="p-2 hover:bg-theme-accent text-theme-primary rounded-full">
                    <Edit3 size={18} />
                 </button>
                 <button onClick={() => handleDelete(poem.id)} className="p-2 hover:bg-red-50 text-red-500 rounded-full">
                    <Trash2 size={18} />
                 </button>
               </div>
            </div>
          </motion.div>
        ))}
        
        {filteredPoems.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
            <PenTool size={48} className="mb-4 opacity-50" />
            <p className="text-lg">
              {poems.length === 0 ? "No poems yet. Start writing!" : "No poems match your filters."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
