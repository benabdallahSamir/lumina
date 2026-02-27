import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Book, FileText, Plus, Trash2, ChevronRight, ChevronUp, ChevronDown, Save, Music, AlignLeft, X, Eye, Edit3, Download } from "lucide-react";
import { clsx } from "clsx";
import { v4 as uuidv4 } from "uuid";

export const BookDetailUI = ({ 
  book, 
  activeSection, 
  isEditMode,
  onToggleEdit,
  onSectionChange, 
  onContentChange, 
  onAddChapter, 
  onDeleteChapter, 
  onRenameChapter,
  onMoveChapter,
  onExportWord
}) => {
  const activeChapter = book.chapters.find(c => c.id === activeSection);
  const [titleEdit, setTitleEdit] = useState("");
  
  // Sync title edit state when active section changes
  useEffect(() => {
      if (activeSection !== 'intro' && activeChapter) {
          setTitleEdit(activeChapter.title);
      }
  }, [activeSection, activeChapter]);

  const handleTitleBlur = () => {
      if (activeSection !== 'intro' && titleEdit.trim() !== "") {
          onRenameChapter(activeSection, titleEdit);
      }
  };

  const handleAddBlock = (type) => {
    if (!activeChapter) return;
    const blocks = activeChapter.blocks || [];
    const newBlock = { id: uuidv4(), type, content: "" };
    onContentChange([...blocks, newBlock]);
  };

  const handleUpdateBlock = (blockId, content) => {
    if (!activeChapter) return;
    const blocks = activeChapter.blocks.map(b => 
        b.id === blockId ? { ...b, content } : b
    );
    onContentChange(blocks);
  };

  const handleDeleteBlock = (blockId) => {
    if (!activeChapter) return;
    if (activeChapter.blocks.length <= 1) return; // Keep at least one block
    const blocks = activeChapter.blocks.filter(b => b.id !== blockId);
    onContentChange(blocks);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-8 bg-theme-main">
      {/* Sidebar */}
      <div className="w-72 border-r border-theme-base bg-theme-sidebar/50 flex flex-col shadow-inner">
        <div className="p-6 border-b border-theme-base bg-theme-sidebar">
            <h2 className="font-bold text-theme-main line-clamp-1 text-lg" title={book.title}>
                {book.title}
            </h2>
            <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-theme-primary font-semibold tracking-wider uppercase">
                    {book.chapters.length} Chapters
                </p>
                <button 
                    onClick={onExportWord}
                    className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-tight bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
                >
                    <Download size={10} /> Export
                </button>
            </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            <button 
                onClick={() => onSectionChange("intro")}
                className={clsx(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    activeSection === "intro" 
                        ? "bg-theme-primary text-white shadow-lg" 
                        : "text-theme-muted hover:bg-theme-sidebar hover:shadow-sm"
                )}
            >
                <Book size={18} />
                Introduction
            </button>
            
            <div className="pt-6 pb-2 px-4 text-[10px] font-bold text-theme-muted uppercase tracking-[0.2em] flex justify-between items-center">
                <span>Chapters</span>
                {isEditMode && (
                    <button 
                        onClick={onAddChapter} 
                        className="p-1 hover:bg-blue-100 hover:text-blue-600 rounded-lg transition-colors"
                    >
                        <Plus size={16} />
                    </button>
                )}
            </div>

            <div className="space-y-1">
                {book.chapters.map((chapter, idx) => (
                    <div key={chapter.id} className="group relative">
                        <button 
                            onClick={() => onSectionChange(chapter.id)}
                            className={clsx(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
                                activeSection === chapter.id 
                                    ? "bg-theme-primary text-white shadow-lg" 
                                    : "text-theme-muted hover:bg-theme-sidebar hover:shadow-sm"
                            )}
                        >
                            <span className={clsx(
                                "font-mono text-[10px] w-5",
                                activeSection === chapter.id ? "text-white/70" : "text-theme-muted/50"
                            )}>{String(idx + 1).padStart(2, '0')}.</span>
                            <span className="line-clamp-1 flex-1">{chapter.title}</span>
                        </button>
                        {isEditMode && (
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-all bg-theme-sidebar/80 backdrop-blur-sm rounded-lg p-0.5 shadow-sm">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onMoveChapter(chapter.id, 'up'); }}
                                    disabled={idx === 0}
                                    className="text-gray-400 hover:text-blue-500 p-1 transition-all disabled:opacity-20 disabled:hover:text-gray-400"
                                    title="Move Up"
                                >
                                    <ChevronUp size={14} />
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onMoveChapter(chapter.id, 'down'); }}
                                    disabled={idx === book.chapters.length - 1}
                                    className="text-gray-400 hover:text-blue-500 p-1 transition-all disabled:opacity-20 disabled:hover:text-gray-400"
                                    title="Move Down"
                                >
                                    <ChevronDown size={14} />
                                </button>
                                    <button 
                                    onClick={(e) => { e.stopPropagation(); onDeleteChapter(chapter.id); }}
                                    className="text-theme-muted hover:text-red-500 p-1 transition-all"
                                    title="Delete Chapter"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full bg-theme-main relative overflow-hidden">
        {/* Header */}
        <div className="p-8 pb-4 border-b border-theme-base flex justify-between items-center backdrop-blur-md bg-theme-main/80 sticky top-0 z-10">
            <div className="flex-1 mr-4">
                {activeSection === 'intro' ? (
                    <h1 className="text-3xl font-bold text-theme-main tracking-tight">Introduction</h1>
                ) : (
                    isEditMode ? (
                        <input 
                            className="text-3xl font-bold text-theme-main outline-none w-full bg-transparent tracking-tight focus:placeholder:opacity-30 border-b border-theme-base focus:border-theme-primary"
                            value={titleEdit}
                            onChange={(e) => setTitleEdit(e.target.value)}
                            onBlur={handleTitleBlur}
                            placeholder="Name your chapter..."
                        />
                    ) : (
                        <h1 className="text-3xl font-bold text-theme-main tracking-tight">{activeChapter?.title}</h1>
                    )
                )}
            </div>
            <div className="flex items-center gap-3">
                <button 
                    onClick={onToggleEdit}
                    className={clsx(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-sm active:scale-95",
                        isEditMode 
                            ? "bg-green-50 text-green-600 hover:bg-green-100" 
                            : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                    )}
                >
                    {isEditMode ? (
                        <><Eye size={18} /> Finish Editing</>
                    ) : (
                        <><Edit3 size={18} /> Edit Section</>
                    )}
                </button>
                {isEditMode && (
                    <div className="text-[10px] uppercase tracking-widest text-gray-300 font-bold flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full">
                        <Save size={10} /> 
                        <span>Syncing</span>
                    </div>
                )}
            </div>
        </div>
        
        {/* Editor Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-12 lg:px-24 xl:px-32">
            <div className="max-w-4xl mx-auto space-y-12 pb-32">
                {activeSection === 'intro' ? (
                    isEditMode ? (
                        <textarea 
                            className="w-full min-h-[500px] resize-none outline-none text-xl text-gray-700 leading-relaxed font-serif placeholder:text-gray-200"
                            placeholder="Begin your journey here..."
                            value={book.introduction}
                            onChange={(e) => onContentChange(e.target.value)}
                        />
                    ) : (
                        <p className="text-xl text-theme-main leading-relaxed font-serif whitespace-pre-line">
                            {book.introduction || "No introduction written yet."}
                        </p>
                    )
                ) : (
                    <>
                        <AnimatePresence mode="popLayout">
                            {(activeChapter?.blocks || []).map((block, idx) => (
                                <motion.div 
                                    key={block.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="group relative"
                                >
                                    {isEditMode && (
                                        <div className="absolute -left-12 top-2 opacity-0 group-hover:opacity-100 transition-all flex flex-col gap-2">
                                            <button 
                                                onClick={() => handleDeleteBlock(block.id)}
                                                className="p-2 text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Remove block"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                            <div className="w-0.5 h-8 bg-gray-100 mx-auto rounded-full" />
                                            <div className="text-[10px] font-bold text-gray-200 uppercase vertical-text tracking-widest pl-2">
                                                {block.type}
                                            </div>
                                        </div>
                                    )}

                                    {block.type === 'prose' ? (
                                        isEditMode ? (
                                            <textarea
                                                rows={1}
                                                className="w-full resize-none outline-none text-xl text-gray-800 leading-relaxed font-serif placeholder:text-gray-200 bg-transparent transition-all overflow-hidden"
                                                placeholder="Write your prose..."
                                                value={block.content}
                                                onChange={(e) => {
                                                    handleUpdateBlock(block.id, e.target.value);
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                            />
                                        ) : (
                                            <p className="text-xl text-theme-main leading-relaxed font-serif whitespace-pre-line">
                                                {block.content}
                                            </p>
                                        )
                                    ) : (
                                        isEditMode ? (
                                            <textarea
                                                rows={1}
                                                className="w-full resize-none outline-none poem-block placeholder:text-gray-300 bg-indigo-50/10 transition-all overflow-hidden"
                                                placeholder="Compose your poem here..."
                                                value={block.content}
                                                onChange={(e) => {
                                                    handleUpdateBlock(block.id, e.target.value);
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                            />
                                        ) : (
                                            <div className="poem-block whitespace-pre-wrap">
                                                {block.content}
                                            </div>
                                        )
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Block Controls */}
                        {isEditMode && (
                            <div className="flex justify-center items-center gap-6 pt-12 border-t border-theme-base group/controls">
                                <button 
                                    onClick={() => handleAddBlock('prose')}
                                    className="flex items-center gap-2 px-6 py-3 bg-theme-sidebar text-theme-muted hover:bg-theme-primary/10 hover:text-theme-primary rounded-2xl text-sm font-bold transition-all shadow-sm hover:shadow-md border border-theme-base"
                                >
                                    <AlignLeft size={16} />
                                    Add Paragraph
                                </button>
                                <div className="text-theme-base font-light translate-y-[2px]">|</div>
                                <button 
                                    onClick={() => handleAddBlock('poem')}
                                    className="flex items-center gap-2 px-6 py-3 bg-theme-sidebar text-theme-muted hover:bg-theme-primary/10 hover:text-theme-primary rounded-2xl text-sm font-bold transition-all shadow-sm hover:shadow-md border border-theme-base"
                                >
                                    <Music size={16} />
                                    Add Poem Section
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

