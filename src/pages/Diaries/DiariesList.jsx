import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Calendar as CalendarIcon, Book, Edit3, MessageSquarePlus } from "lucide-react";
import { Button } from "../../components/Button";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";
import { Calendar } from "../../components/Calendar";

export const DiariesList = () => {
    const [diaries, setDiaries] = useState([]);
    const [poems, setPoems] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState("");
    const [selectedPoems, setSelectedPoems] = useState([]);

    const loadData = async () => {
        const data = await db.read();
        if (data) {
            setDiaries(data.diaries || []);
            setPoems(data.poems || []);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const selectedEntry = useMemo(() => {
        return diaries.find(d => d.date === selectedDate);
    }, [diaries, selectedDate]);

    useEffect(() => {
        if (selectedEntry) {
            setEditContent(selectedEntry.content);
            setSelectedPoems(selectedEntry.poemMentions || []);
            setIsEditing(false);
        } else {
            setEditContent("");
            setSelectedPoems([]);
            setIsEditing(true);
        }
    }, [selectedEntry, selectedDate]);

    const handleSave = async () => {
        if (!editContent.trim()) return;

        const data = await db.read();
        if (!data) return;

        const newEntry = {
            id: selectedEntry?.id || uuidv4(),
            date: selectedDate,
            content: editContent,
            poemMentions: selectedPoems
        };

        if (selectedEntry) {
            const index = data.diaries.findIndex(d => d.id === selectedEntry.id);
            if (index !== -1) data.diaries[index] = newEntry;
        } else {
            data.diaries.push(newEntry);
        }

        await db.write(data);
        await loadData();
        setIsEditing(false);
        Swal.fire({
            title: "Saved!",
            icon: "success",
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 2000
        });
    };

    const handleDelete = async () => {
        if (!selectedEntry) return;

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
                data.diaries = data.diaries.filter(d => d.id !== selectedEntry.id);
                await db.write(data);
                await loadData();
                Swal.fire("Deleted!", "Your entry has been deleted.", "success");
            }
        }
    };

    const togglePoemMention = (poemId) => {
        if (!isEditing) return;
        setSelectedPoems(prev => 
            prev.includes(poemId) ? prev.filter(id => id !== poemId) : [...prev, poemId]
        );
    };

    const entryDates = useMemo(() => diaries.map(d => d.date), [diaries]);

    return (
        <div className="h-[calc(100vh-120px)] flex flex-col">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-theme-main">
                        My Journey
                    </h1>
                    <p className="text-theme-muted">Capture your moments and thoughts</p>
                </div>
            </header>

            <div className="flex gap-8 flex-1 overflow-hidden">
                {/* Left: Calendar Section */}
                <div className="w-96 flex-shrink-0">
                    <Calendar 
                        selectedDate={selectedDate} 
                        onDateSelect={setSelectedDate} 
                        entryDates={entryDates}
                    />
                    
                    <div className="mt-6 bg-theme-accent/50 rounded-2xl p-4 border border-theme-base">
                        <div className="flex items-center gap-2 text-theme-primary font-semibold mb-1">
                            <CalendarIcon size={16} />
                            <span>Stats</span>
                        </div>
                        <p className="text-sm text-theme-muted">
                            Total entries: <span className="font-bold">{diaries.length}</span>
                        </p>
                    </div>
                </div>

                {/* Right: Entry Detail Section */}
                <div className="flex-1 bg-theme-sidebar/50 backdrop-blur-md rounded-3xl shadow-xl border border-theme-base flex flex-col overflow-hidden relative">
                    <div className="p-6 border-b border-theme-base flex justify-between items-center bg-theme-sidebar/30">
                        <div>
                            <h2 className="text-xl font-bold text-theme-main">
                                {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </h2>
                            <p className="text-sm text-theme-muted">
                                {selectedEntry ? "Reviewing your thoughts" : "A blank page awaits"}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            {selectedEntry && !isEditing && (
                                <>
                                    <button 
                                        onClick={() => setIsEditing(true)}
                                        className="p-2 hover:bg-theme-sidebar hover:shadow-md rounded-xl transition-all text-theme-muted hover:text-theme-primary"
                                        title="Edit Entry"
                                    >
                                        <Edit3 size={20} />
                                    </button>
                                    <button 
                                        onClick={handleDelete}
                                        className="p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all text-gray-400"
                                        title="Delete Entry"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        <AnimatePresence mode="wait">
                            {isEditing ? (
                                <motion.div
                                    key="editor"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="h-full flex flex-col"
                                >
                                    <textarea
                                        autoFocus
                                        className="w-full flex-1 p-0 bg-transparent border-none outline-none resize-none text-xl text-theme-main leading-relaxed placeholder:text-theme-muted/50 font-serif"
                                        placeholder="Dear Diary, today I..."
                                        value={editContent}
                                        onChange={e => setEditContent(e.target.value)}
                                    />
                                    
                                    <div className="mt-8 pt-6 border-t border-theme-base">
                                        <h3 className="text-xs font-bold text-theme-muted uppercase tracking-widest mb-4">Connect Poems</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {poems.map(poem => (
                                                <button 
                                                    key={poem.id}
                                                    onClick={() => togglePoemMention(poem.id)}
                                                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                                                        selectedPoems.includes(poem.id) 
                                                          ? "bg-purple-600 text-white border-purple-600 shadow-lg shadow-purple-100"
                                                          : "bg-white text-gray-600 border-gray-100 hover:border-purple-200 hover:text-purple-600"
                                                    }`}
                                                >
                                                    {poem.title}
                                                </button>
                                            ))}
                                            {poems.length === 0 && <span className="text-sm text-gray-400 italic">No poems available to mention</span>}
                                        </div>
                                    </div>
                                    
                                    <div className="mt-8 flex justify-end gap-3">
                                        {selectedEntry && (
                                            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                                        )}
                                        <Button onClick={handleSave} className="px-8 shadow-lg shadow-blue-100">
                                            Save Entry
                                        </Button>
                                    </div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="viewer"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="h-full"
                                >
                                    {selectedEntry ? (
                                        <>
                                            <p className="text-xl text-theme-main leading-relaxed whitespace-pre-line font-serif">
                                                {selectedEntry.content}
                                            </p>
                                            
                                            {selectedEntry.poemMentions && selectedEntry.poemMentions.length > 0 && (
                                                <div className="mt-12 pt-8 border-t border-gray-100">
                                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Mentioned Poems</h3>
                                                    <div className="flex flex-wrap gap-3">
                                                        {selectedEntry.poemMentions.map(pId => {
                                                            const poem = poems.find(p => p.id === pId);
                                                            if (!poem) return null;
                                                            return (
                                                                <Link key={pId} to="/poems" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 text-purple-600 text-sm hover:bg-purple-100 transition-all border border-purple-100 group">
                                                                    <Book size={16} className="group-hover:scale-110 transition-transform" />
                                                                    <span className="font-semibold">{poem.title}</span>
                                                                </Link>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                            <MessageSquarePlus size={48} className="mb-4 opacity-50" />
                                            <p>No entry for this date yet.</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};

