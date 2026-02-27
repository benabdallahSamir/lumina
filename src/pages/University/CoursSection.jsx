import { useState } from "react";
import { Plus, FileText, ChevronDown, ChevronRight, Link as LinkIcon, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../../components/Button";
import { v4 as uuidv4 } from "uuid";
import Swal from 'sweetalert2';

export const CoursSection = ({ module, onUpdate, isEditMode }) => {
    const [chapters, setChapters] = useState(module.sections.cours.chapters || []);
    const [showChapterModal, setShowChapterModal] = useState(false);
    const [newChapter, setNewChapter] = useState({ title: "" });
    const [expandedChapters, setExpandedChapters] = useState({});

    const toggleChapter = (id) => {
        setExpandedChapters(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const addChapter = async () => {
        if (!newChapter.title.trim()) return;
        
        const chapter = {
            id: uuidv4(),
            title: newChapter.title,
            documents: []
        };

        const updatedChapters = [...(module.sections.cours.chapters || []), chapter];
        const updatedModule = {
            ...module,
            sections: {
                ...module.sections,
                cours: { ...module.sections.cours, chapters: updatedChapters }
            }
        };

        await onUpdate(updatedModule);
        setNewChapter({ title: "" });
        setShowChapterModal(false);
    };

    const addDocument = async (chapterId, docName) => {
        if (!docName.trim()) return;
        
        const updatedChapters = (module.sections.cours.chapters || []).map(c => {
            if (c.id === chapterId) {
                return {
                    ...c,
                    documents: [...(c.documents || []), { id: uuidv4(), name: docName, url: "#" }]
                };
            }
            return c;
        });

        const updatedModule = {
            ...module,
            sections: {
                ...module.sections,
                cours: { ...module.sections.cours, chapters: updatedChapters }
            }
        };
        await onUpdate(updatedModule);
    };
    
    const deleteChapter = async (id, e) => {
         e.stopPropagation();
         
         const result = await Swal.fire({
            title: 'Delete this chapter?',
            text: "This will remove all documents in this chapter.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
             const updatedChapters = (module.sections.cours.chapters || []).filter(c => c.id !== id);
             const updatedModule = {
                ...module,
                sections: {
                    ...module.sections,
                    cours: { ...module.sections.cours, chapters: updatedChapters }
                }
            };
            await onUpdate(updatedModule);
            Swal.fire('Deleted!', 'Chapter has been deleted.', 'success');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-theme-main">Lectures & Chapters</h3>
                {isEditMode && (
                    <Button onClick={() => setShowChapterModal(true)} className="flex items-center gap-2">
                        <Plus size={18} /> Add Chapter
                    </Button>
                )}
            </div>

            <div className="space-y-4">
                {module.sections.cours.chapters?.map(chapter => (
                    <div key={chapter.id} className="bg-theme-sidebar rounded-xl border border-theme-base shadow-sm overflow-hidden">
                        <div 
                            className="p-4 flex items-center justify-between cursor-pointer hover:bg-theme-accent/50 transition-colors"
                            onClick={() => toggleChapter(chapter.id)}
                        >
                            <div className="flex items-center gap-3">
                                {expandedChapters[chapter.id] ? <ChevronDown size={20} className="text-theme-muted" /> : <ChevronRight size={20} className="text-theme-muted" />}
                                <h4 className="font-bold text-theme-main">{chapter.title}</h4>
                                <span className="text-xs text-theme-muted bg-theme-accent px-2 py-1 rounded-full">
                                    {(chapter.documents || []).length} docs
                                </span>
                            </div>
                            {isEditMode && (
                                <button onClick={(e) => deleteChapter(chapter.id, e)} className="p-2 text-gray-400 hover:text-red-500">
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>

                        <AnimatePresence>
                            {expandedChapters[chapter.id] && (
                                <motion.div 
                                    initial={{ height: 0 }}
                                    animate={{ height: "auto" }}
                                    exit={{ height: 0 }}
                                    className="border-t border-gray-100"
                                >
                                    <div className="p-4 bg-theme-accent/30">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                                            {chapter.documents?.map(doc => (
                                                <div key={doc.id} className="flex items-center gap-3 p-3 bg-theme-sidebar rounded-lg border border-theme-base hover:border-theme-primary transition-colors group">
                                                    <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-500">
                                                        <FileText size={16} />
                                                    </div>
                                                    <span className="text-sm font-medium text-theme-main truncate flex-1">{doc.name}</span>
                                                    <button className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <LinkIcon size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                        
                                            {isEditMode && (
                                                <div className="flex gap-2">
                                                    <input 
                                                        className="flex-1 text-sm px-3 py-2 rounded-lg border border-theme-base bg-theme-sidebar text-theme-main outline-none focus:border-theme-primary"
                                                    placeholder="Add document name/url..."
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            addDocument(chapter.id, e.currentTarget.value);
                                                            e.currentTarget.value = "";
                                                        }
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </div>

            <AnimatePresence>
                {showChapterModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-theme-sidebar rounded-2xl w-full max-w-sm p-6 shadow-xl border border-theme-base"
                        >
                            <h3 className="text-lg font-bold mb-4 text-theme-main">New Chapter</h3>
                            <input 
                                className="w-full px-4 py-2 rounded-xl border border-theme-base bg-theme-accent/50 text-theme-main outline-none focus:ring-2 focus:ring-theme-primary mb-4"
                                placeholder="Chapter Title"
                                value={newChapter.title}
                                onChange={e => setNewChapter({ title: e.target.value })}
                                autoFocus
                            />
                            <div className="flex justify-end gap-3">
                                <Button variant="ghost" onClick={() => setShowChapterModal(false)}>Cancel</Button>
                                <Button onClick={addChapter}>Add</Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
