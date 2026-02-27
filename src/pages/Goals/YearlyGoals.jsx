import { useState } from "react";
import { Plus, Trash2, CheckCircle, Circle, ChevronLeft, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../../components/Button";
import { v4 as uuidv4 } from "uuid";
import Swal from 'sweetalert2';

export const YearlyGoals = ({ data, year, onUpdate }) => {
    const [newYearlyGoal, setNewYearlyGoal] = useState("");
    const [newYearlyCategory, setNewYearlyCategory] = useState("Personal"); 
    const [expandedGoals, setExpandedGoals] = useState({});
    const [editingGoalId, setEditingGoalId] = useState(null);
    const [editingSubGoalId, setEditingSubGoalId] = useState(null);
    const [editText, setEditText] = useState("");

    const toggleGoalExpansion = (goalId) => {
        setExpandedGoals(prev => ({ ...prev, [goalId]: !prev[goalId] }));
    };

    const startEditingGoal = (goalId, currentText) => {
        setEditingGoalId(goalId);
        setEditText(currentText);
    };

    const startEditingSubGoal = (subGoalId, currentText) => {
        setEditingSubGoalId(subGoalId);
        setEditText(currentText);
    };

    const saveGoalEdit = async (goalId) => {
        if (!editText.trim()) return;
        const newData = { ...data };
        const yearData = newData.years?.[year];
        if (yearData && yearData.goals) {
            const goal = yearData.goals.find(g => g.id === goalId);
            if (goal) {
                goal.text = editText.trim();
                await onUpdate(newData);
            }
        }
        setEditingGoalId(null);
        setEditText("");
    };

    const saveSubGoalEdit = async (goalId, subGoalId) => {
        if (!editText.trim()) return;
        const newData = { ...data };
        const yearData = newData.years?.[year];
        if (yearData && yearData.goals) {
            const goal = yearData.goals.find(g => g.id === goalId);
            if (goal && goal.subGoals) {
                const sub = goal.subGoals.find(s => s.id === subGoalId);
                if (sub) {
                    sub.text = editText.trim();
                    await onUpdate(newData);
                }
            }
        }
        setEditingSubGoalId(null);
        setEditText("");
    };

    const cancelEdit = () => {
        setEditingGoalId(null);
        setEditingSubGoalId(null);
        setEditText("");
    };

    const addYearlyGoal = async () => {
        if (!newYearlyGoal.trim()) return;
        
        const newData = { ...data };
        if (!newData.years[year]) newData.years[year] = { months: {}, goals: [] };
        if (!newData.years[year].goals) newData.years[year].goals = [];

        newData.years[year].goals.push({
            id: uuidv4(),
            text: newYearlyGoal,
            category: newYearlyCategory,
            progress: 0,
            subGoals: [],
            completed: false
        });

        await onUpdate(newData);
        setNewYearlyGoal("");
    };

    const updateYearlyGoalProgress = async (goalId, newProgress) => {
        const newData = { ...data };
        const yearData = newData.years?.[year];
        if (yearData && yearData.goals) {
            const goal = yearData.goals.find(g => g.id === goalId);
            if (goal) {
                goal.progress = parseInt(newProgress);
                goal.completed = goal.progress === 100;
                await onUpdate(newData);
            }
        }
    };

    const addYearlySubGoal = async (goalId, text) => {
         if (!text.trim()) return;
         const newData = { ...data };
         const yearData = newData.years?.[year];
         if (yearData && yearData.goals) {
             const goal = yearData.goals.find(g => g.id === goalId);
             if (goal) {
                 if (!goal.subGoals) goal.subGoals = [];
                 goal.subGoals.push({ id: uuidv4(), text, completed: false });
                 await onUpdate(newData);
             }
         }
    };

    const toggleYearlySubGoal = async (goalId, subGoalId) => {
        const newData = { ...data };
        const yearData = newData.years?.[year];
        if (yearData && yearData.goals) {
            const goal = yearData.goals.find(g => g.id === goalId);
            if (goal && goal.subGoals) {
                const sub = goal.subGoals.find(s => s.id === subGoalId);
                if (sub) {
                    sub.completed = !sub.completed;
                    
                    const completedCount = goal.subGoals.filter(s => s.completed).length;
                    goal.progress = Math.round((completedCount / goal.subGoals.length) * 100);
                    if (goal.progress === 100) goal.completed = true;
                    else goal.completed = false;

                    await onUpdate(newData);
                }
            }
        }
    };

    const deleteYearlySubGoal = async (goalId, subGoalId) => {
        const newData = { ...data };
         const yearData = newData.years?.[year];
         if (yearData && yearData.goals) {
             const goal = yearData.goals.find(g => g.id === goalId);
             if (goal && goal.subGoals) {
                 goal.subGoals = goal.subGoals.filter(s => s.id !== subGoalId);
                 await onUpdate(newData);
             }
         }
    };

    const deleteYearlyGoal = async (goalId) => {
        const result = await Swal.fire({
            title: 'Delete this goal?',
            text: "This will simplify remove the goal from your list.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            const newData = { ...data };
            const yearData = newData.years?.[year];
            if (yearData && yearData.goals) {
                yearData.goals = yearData.goals.filter(g => g.id !== goalId);
                await onUpdate(newData);
                Swal.fire('Deleted!', 'Goal has been deleted.', 'success');
            }
        }
    };

    const yearData = data.years?.[year] || { goals: [] };

    return (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 min-h-[calc(100vh-200px)]">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                    <Target size={24} />
                    Yearly Resolutions
                </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Input Area */}
                <div className="bg-white p-4 rounded-xl border border-blue-100 shadow-sm h-fit">
                     <h4 className="font-bold text-gray-700 mb-3 text-sm uppercase tracking-wide">Add New Goal</h4>
                     <div className="flex flex-col gap-3">
                        <input 
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50 text-sm"
                            placeholder="Category (e.g., Health, Career)"
                            value={newYearlyCategory}
                            onChange={e => setNewYearlyCategory(e.target.value)}
                            list="category-suggestions"
                        />
                        <datalist id="category-suggestions">
                            <option value="Personal" />
                            <option value="Health" />
                            <option value="Career" />
                            <option value="Finance" />
                            <option value="Education" />
                        </datalist>

                        <input 
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
                            placeholder="What do you want to achieve?"
                            value={newYearlyGoal}
                            onChange={e => setNewYearlyGoal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addYearlyGoal()}
                        />
                        <Button onClick={addYearlyGoal} className="bg-blue-600 hover:bg-blue-700 text-white w-full">Add Goal</Button>
                     </div>
                </div>

                {/* Goals Display */}
                <div className="space-y-6">
                    {yearData.goals && Object.entries(yearData.goals.reduce((acc, goal) => {
                        const cat = goal.category || "Uncategorized";
                        if (!acc[cat]) acc[cat] = [];
                        acc[cat].push(goal);
                        return acc;
                    }, {})).map(([category, goals]) => (
                        <div key={category} className="bg-white/60 p-4 rounded-xl border border-blue-100/60">
                            <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
                                 <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                {category}
                            </h4>
                            <div className="space-y-3">
                                {goals.map(goal => (
                                    <div key={goal.id} className="bg-white p-3 rounded-lg border border-blue-50 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <div className="mt-1">
                                                {goal.progress >= 100 ? (
                                                    <CheckCircle size={20} className="text-green-500" />
                                                ) : (
                                                   <div className="relative w-5 h-5 flex items-center justify-center">
                                                       <Circle size={20} className="text-gray-300" />
                                                       <span className="absolute text-[8px] font-bold text-blue-600">{goal.progress}%</span>
                                                   </div>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    {editingGoalId === goal.id ? (
                                                        <div className="flex-1 flex gap-2">
                                                            <input 
                                                                className="flex-1 px-2 py-1 border border-blue-400 rounded outline-none focus:ring-2 focus:ring-blue-300"
                                                                value={editText}
                                                                onChange={(e) => setEditText(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') saveGoalEdit(goal.id);
                                                                    if (e.key === 'Escape') cancelEdit();
                                                                }}
                                                                onBlur={() => saveGoalEdit(goal.id)}
                                                                autoFocus
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span 
                                                            className={`font-medium cursor-pointer hover:text-blue-600 ${goal.progress >= 100 ? "text-gray-400 line-through" : "text-gray-800"}`}
                                                            onClick={() => startEditingGoal(goal.id, goal.text)}
                                                            title="Click to edit"
                                                        >
                                                            {goal.text}
                                                        </span>
                                                    )}
                                                    <div className="flex gap-1">
                                                        <button onClick={() => toggleGoalExpansion(goal.id)} className="text-gray-400 hover:text-blue-500 p-1">
                                                            {expandedGoals[goal.id] ? <ChevronLeft size={16} className="-rotate-90" /> : <ChevronLeft size={16} className="rotate-90" />}
                                                        </button>
                                                        <button onClick={() => deleteYearlyGoal(goal.id)} className="text-gray-400 hover:text-red-500 p-1">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                <div className="mt-2 flex items-center gap-2">
                                                    <input 
                                                        type="range" 
                                                        min="0" max="100" 
                                                        value={goal.progress || 0} 
                                                        onChange={(e) => updateYearlyGoalProgress(goal.id, e.target.value)}
                                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                                    />
                                                </div>

                                                <AnimatePresence>
                                                    {expandedGoals[goal.id] && (
                                                        <motion.div 
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: "auto", opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            className="mt-3 pl-4 border-l-2 border-gray-100 overflow-hidden"
                                                        >
                                                            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Sub-goals</p>
                                                            <div className="space-y-2 mb-2">
                                                                {goal.subGoals && goal.subGoals.map(sub => (
                                                                    <div key={sub.id} className="flex items-center gap-2 group/sub">
                                                                         <button onClick={() => toggleYearlySubGoal(goal.id, sub.id)} className={`transition-colors ${sub.completed ? "text-green-500" : "text-gray-300 hover:text-gray-400"}`}>
                                                                            {sub.completed ? <CheckCircle size={14} /> : <Circle size={14} />}
                                                                        </button>
                                                                        {editingSubGoalId === sub.id ? (
                                                                            <input 
                                                                                className="flex-1 text-sm px-2 py-0.5 border border-blue-400 rounded outline-none focus:ring-2 focus:ring-blue-300"
                                                                                value={editText}
                                                                                onChange={(e) => setEditText(e.target.value)}
                                                                                onKeyDown={(e) => {
                                                                                    if (e.key === 'Enter') saveSubGoalEdit(goal.id, sub.id);
                                                                                    if (e.key === 'Escape') cancelEdit();
                                                                                }}
                                                                                onBlur={() => saveSubGoalEdit(goal.id, sub.id)}
                                                                                autoFocus
                                                                            />
                                                                        ) : (
                                                                            <span 
                                                                                className={`text-sm cursor-pointer hover:text-blue-600 ${sub.completed ? "text-gray-400 line-through" : "text-gray-600"}`}
                                                                                onClick={() => startEditingSubGoal(sub.id, sub.text)}
                                                                                title="Click to edit"
                                                                            >
                                                                                {sub.text}
                                                                            </span>
                                                                        )}
                                                                        <button onClick={() => deleteYearlySubGoal(goal.id, sub.id)} className="opacity-0 group-hover/sub:opacity-100 text-red-300 hover:text-red-500 transition-all p-0.5 ml-auto">
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                            <input 
                                                                className="w-full text-xs bg-gray-50 px-2 py-1.5 rounded border border-gray-200 outline-none focus:border-blue-400"
                                                                placeholder="+ Add step"
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        addYearlySubGoal(goal.id, e.currentTarget.value);
                                                                        e.currentTarget.value = "";
                                                                    }
                                                                }}
                                                            />
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                    {(!yearData.goals || yearData.goals.length === 0) && (
                         <div className="text-center py-10 text-blue-300 italic">
                            <p>Start by adding a category and a goal on the left.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
