import { useState } from "react";
import { Plus, ChevronDown, ChevronRight, Code, Type, Trash2, CheckCircle, Circle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../../components/Button";
import { v4 as uuidv4 } from "uuid";
import React from 'react';
import Swal from 'sweetalert2';

export const TDTPSection = ({ module, type, onUpdate, isEditMode }) => {
    // type is 'td' or 'tp'
    const sectionData = module.sections[type];
    const items = sectionData.series || sectionData.labs || [];
    const itemName = type === 'td' ? 'Series' : 'Lab';

    const [showModal, setShowModal] = useState(false);
    const [newItem, setNewItem] = useState({ title: "" });
    const [expandedItems, setExpandedItems] = useState({});
    const [expandedExercises, setExpandedExercises] = useState({});

    const toggleItem = (id) => {
        setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleExercise = (id) => {
        setExpandedExercises(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const addItem = async () => {
        if (!newItem.title.trim() || !isEditMode) return;
        
        const item = {
            id: uuidv4(),
            title: newItem.title,
            exercises: []
        };

        const currentItems = [...items, item];
        const updatedModule = { ...module };
        if (type === 'td') updatedModule.sections.td.series = currentItems;
        else updatedModule.sections.tp.labs = currentItems;

        await onUpdate(updatedModule);
        setNewItem({ title: "" });
        setShowModal(false);
    };

    const addExercise = async (itemId, question) => {
        if (!question.trim() || !isEditMode) return;
        
        const updatedItems = items.map(i => {
            if (i.id === itemId) {
                return {
                    ...i,
                    exercises: [...(i.exercises || []), { 
                        id: uuidv4(), 
                        question, 
                        solution: { type: 'text', content: '' },
                        completed: false 
                    }]
                };
            }
            return i;
        });

        const updatedModule = { ...module };
        if (type === 'td') updatedModule.sections.td.series = updatedItems;
        else updatedModule.sections.tp.labs = updatedItems;

        await onUpdate(updatedModule);
    };

    const updateSolution = async (itemId, exerciseId, solutionType, content) => {
        if (!isEditMode) return;
        const updatedItems = items.map(i => {
            if (i.id === itemId) {
                return {
                    ...i,
                    exercises: i.exercises.map(ex => {
                         if (ex.id === exerciseId) {
                             return { ...ex, solution: { type: solutionType, content } };
                         }
                         return ex;
                    })
                };
            }
            return i;
        });

        const updatedModule = { ...module };
        if (type === 'td') updatedModule.sections.td.series = updatedItems;
        else updatedModule.sections.tp.labs = updatedItems;

        await onUpdate(updatedModule);
    };

    const toggleComplete = async (itemId, exerciseId) => {
         if (!isEditMode) return;
         const updatedItems = items.map(i => {
            if (i.id === itemId) {
                return {
                    ...i,
                    exercises: i.exercises.map(ex => {
                         if (ex.id === exerciseId) {
                             return { ...ex, completed: !ex.completed };
                         }
                         return ex;
                    })
                };
            }
            return i;
        });

        const updatedModule = { ...module };
        if (type === 'td') updatedModule.sections.td.series = updatedItems;
        else updatedModule.sections.tp.labs = updatedItems;

        await onUpdate(updatedModule);
    }
    
    const deleteItem = async (id, e) => {
         e.stopPropagation();
         if (!isEditMode) return;
         
         const result = await Swal.fire({
            title: `Delete this ${itemName}?`,
            text: "All exercises in this section will be removed.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
             const updatedItems = items.filter(i => i.id !== id);
             const updatedModule = { ...module };
             if (type === 'td') updatedModule.sections.td.series = updatedItems;
             else updatedModule.sections.tp.labs = updatedItems;
             
             await onUpdate(updatedModule);
             Swal.fire('Deleted!', `${itemName} has been deleted.`, 'success');
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-theme-main uppercase tracking-wide">{itemName}s</h3>
                {isEditMode && (
                    <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
                        <Plus size={18} /> Add {itemName}
                    </Button>
                )}
            </div>

            <div className="space-y-4">
                {items.map(item => (
                    <div key={item.id} className="bg-theme-sidebar rounded-xl border border-theme-base shadow-sm overflow-hidden">
                        <div 
                            className="p-4 flex items-center justify-between cursor-pointer hover:bg-theme-accent/50 transition-colors"
                            onClick={() => toggleItem(item.id)}
                        >
                             <div className="flex items-center gap-3">
                                {expandedItems[item.id] ? <ChevronDown size={20} className="text-theme-muted" /> : <ChevronRight size={20} className="text-theme-muted" />}
                                <h4 className="font-bold text-theme-main">{item.title}</h4>
                                <span className="text-xs text-theme-muted bg-theme-accent px-2 py-1 rounded-full">
                                    {(item.exercises || []).length} Exercises
                                </span>
                            </div>
                            {isEditMode && (
                                <button onClick={(e) => deleteItem(item.id, e)} className="p-2 text-gray-400 hover:text-red-500">
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>

                        <AnimatePresence>
                            {expandedItems[item.id] && (
                                <motion.div 
                                    initial={{ height: 0 }}
                                    animate={{ height: "auto" }}
                                    exit={{ height: 0 }}
                                    className="border-t border-gray-100"
                                >
                                    <div className="p-4 bg-theme-accent/30 space-y-4">
                                        <div className="space-y-3">
                                            {item.exercises?.map(ex => (
                                                <div key={ex.id} className="bg-theme-sidebar rounded-lg border border-theme-base overflow-hidden">
                                                    <div className="p-3 flex items-start gap-3">
                                                        <button 
                                                            onClick={() => toggleComplete(item.id, ex.id)} 
                                                            className={`mt-1 ${ex.completed ? "text-green-500" : "text-gray-300 hover:text-gray-400"} ${!isEditMode && 'cursor-default'}`}
                                                            disabled={!isEditMode}
                                                        >
                                                            {ex.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
                                                        </button>
                                                        <div className="flex-1">
                                                            <div className="cursor-pointer" onClick={() => toggleExercise(ex.id)}>
                                                                <p className={`font-medium mb-1 ${ex.completed ? "text-theme-muted line-through" : "text-theme-main"}`}>{ex.question}</p>
                                                                <p className="text-xs text-blue-500 font-medium">
                                                                    {expandedExercises[ex.id] ? "Hide Solution" : "Show Solution"}
                                                                </p>
                                                            </div>

                                                            <AnimatePresence>
                                                                {expandedExercises[ex.id] && (
                                                                    <motion.div 
                                                                        initial={{ height: 0, opacity: 0 }}
                                                                        animate={{ height: "auto", opacity: 1 }}
                                                                        exit={{ height: 0, opacity: 0 }}
                                                                        className="mt-3 bg-theme-accent/30 rounded-lg p-3 border border-theme-base"
                                                                    >
                                                                        <div className="flex items-center gap-2 mb-2 border-b border-theme-base pb-2">
                                                                            <span className="text-xs font-bold text-theme-muted uppercase">Solution Type:</span>
                                                                            <button 
                                                                                onClick={() => updateSolution(item.id, ex.id, 'text', ex.solution?.content || "")}
                                                                                className={`p-1 rounded ${ex.solution?.type === 'text' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:bg-gray-200'} ${!isEditMode && 'hidden'}`}
                                                                            >
                                                                                <Type size={14} />
                                                                            </button>
                                                                            <button 
                                                                                onClick={() => updateSolution(item.id, ex.id, 'code', ex.solution?.content || "")}
                                                                                className={`p-1 rounded ${ex.solution?.type === 'code' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:bg-gray-200'} ${!isEditMode && 'hidden'}`}
                                                                            >
                                                                                <Code size={14} />
                                                                            </button>
                                                                            {!isEditMode && (
                                                                                <span className="text-xs font-mono text-theme-muted bg-theme-accent px-2 py-0.5 rounded">
                                                                                    {ex.solution?.type?.toUpperCase()}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        
                                                                        {ex.solution?.type === 'code' ? (
                                                                            <textarea 
                                                                                className={`w-full bg-slate-800 text-green-400 font-mono text-sm p-3 rounded-lg outline-none ${!isEditMode && 'bg-slate-900 cursor-default'}`}
                                                                                rows={4}
                                                                                value={ex.solution.content}
                                                                                onChange={(e) => updateSolution(item.id, ex.id, 'code', e.target.value)}
                                                                                readOnly={!isEditMode}
                                                                                placeholder="// Write your code solution here..."
                                                                            />
                                                                        ) : (
                                                                            <textarea 
                                                                                className={`w-full bg-theme-sidebar text-theme-main text-sm p-3 rounded-lg border border-theme-base outline-none focus:border-theme-primary ${!isEditMode && 'bg-theme-accent/30 cursor-default'}`}
                                                                                rows={3}
                                                                                value={ex.solution?.content || ""}
                                                                                onChange={(e) => updateSolution(item.id, ex.id, 'text', e.target.value)}
                                                                                readOnly={!isEditMode}
                                                                                placeholder="Write your text solution here..."
                                                                            />
                                                                        )}
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        
                                        {isEditMode && (
                                            <div className="flex gap-2">
                                                <input 
                                                    className="flex-1 text-sm px-3 py-2 rounded-lg border border-gray-200 outline-none focus:border-blue-400"
                                                    placeholder={`Add new exercise question...`}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            addExercise(item.id, e.currentTarget.value);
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
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-theme-sidebar rounded-2xl w-full max-w-sm p-6 shadow-xl border border-theme-base"
                        >
                            <h3 className="text-lg font-bold mb-4">New {itemName}</h3>
                            <input 
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                                placeholder={`${itemName} Title (e.g., Series 1)`}
                                value={newItem.title}
                                onChange={e => setNewItem({ title: e.target.value })}
                                autoFocus
                            />
                            <div className="flex justify-end gap-3">
                                <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                                <Button onClick={addItem}>Add</Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
