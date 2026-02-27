import { useState } from "react";
import { Plus, Trash2, CheckCircle, Circle, Calendar, Tags, Link as LinkIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "../../components/Button";
import { v4 as uuidv4 } from "uuid";
import Swal from 'sweetalert2';

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const MonthlyGoals = ({ data, year, onUpdate }) => {
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [newCategory, setNewCategory] = useState("");
    const [currentGoal, setCurrentGoal] = useState("");
    
    // Category Edit States
    const [editingCategoryId, setEditingCategoryId] = useState(null);
    const [editCategoryText, setEditCategoryText] = useState("");
    
    // Duration states
    const [durationStart, setDurationStart] = useState("");
    const [durationEnd, setDurationEnd] = useState("");
    const [showDurationModal, setShowDurationModal] = useState(false);

    // Edit states
    const [editingGoalId, setEditingGoalId] = useState(null);
    const [editingSubGoalId, setEditingSubGoalId] = useState(null);
    const [editingMonthGoalSubId, setEditingMonthGoalSubId] = useState(null);
    const [editText, setEditText] = useState("");
    const [expandedGoals, setExpandedGoals] = useState({});

    const startEditingGoal = (goalId, currentText) => {
        setEditingGoalId(goalId);
        setEditText(currentText);
    };

    const startEditingSubGoal = (subGoalId, currentText) => {
        setEditingSubGoalId(subGoalId);
        setEditText(currentText);
    };

    const startEditingMonthGoalSub = (subGoalId, currentText) => {
        setEditingMonthGoalSubId(subGoalId);
        setEditText(currentText);
    };

    const toggleGoalExpansion = (goalId) => {
        setExpandedGoals(prev => ({ ...prev, [goalId]: !prev[goalId] }));
    };

    const saveGoalEdit = async (goalId) => {
        if (!editText.trim()) return;
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal) {
                goal.text = editText.trim();
                await onUpdate(newData);
            }
        }
        setEditingGoalId(null);
        setEditText("");
    };

    const saveSubGoalEdit = async (durationId, subGoalId) => {
        if (!editText.trim()) return;
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const duration = mData.durations.find(d => d.id === durationId);
            if (duration) {
                const sub = duration.subGoals.find(s => s.id === subGoalId);
                if (sub) {
                    sub.text = editText.trim();
                    await onUpdate(newData);
                }
            }
        }
        setEditingSubGoalId(null);
        setEditText("");
    };

    const saveMonthGoalSubEdit = async (goalId, subGoalId) => {
        if (!editText.trim()) return;
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal && goal.subGoals) {
                const sub = goal.subGoals.find(s => s.id === subGoalId);
                if (sub) {
                    sub.text = editText.trim();
                    await onUpdate(newData);
                }
            }
        }
        setEditingMonthGoalSubId(null);
        setEditText("");
    };

    const cancelEdit = () => {
        setEditingGoalId(null);
        setEditingSubGoalId(null);
        setEditingMonthGoalSubId(null);
        setEditingCategoryId(null);
        setEditText("");
    };

    const getMonthData = () => {
        return data.years?.[year]?.months?.[selectedMonth] || { goals: [], durations: [] };
    };

    const monthData = getMonthData();
    const yearlyGoals = data.years?.[year]?.goals || [];

    const addCategory = async () => {
        if (!newCategory.trim()) return;
        const newData = { ...data };
        if (!newData.categories.includes(newCategory)) {
            newData.categories.push(newCategory);
            await onUpdate(newData);
        }
        setNewCategory("");
    };

    const startEditingCategory = (cat) => {
        setEditingCategoryId(cat);
        setEditCategoryText(cat);
    };

    const saveCategoryEdit = async (oldCat) => {
        if (!editCategoryText.trim() || editCategoryText === oldCat) {
            setEditingCategoryId(null);
            return;
        }
        const newData = { ...data };
        // Update categories array
        newData.categories = newData.categories.map(c => c === oldCat ? editCategoryText.trim() : c);
        
        // Update all monthly goals across all years/months
        Object.keys(newData.years).forEach(y => {
            if (newData.years[y].months) {
                Object.keys(newData.years[y].months).forEach(m => {
                    newData.years[y].months[m].goals.forEach(g => {
                        if (g.categoryId === oldCat) g.categoryId = editCategoryText.trim();
                    });
                });
            }
        });

        await onUpdate(newData);
        setEditingCategoryId(null);
    };

    const addMonthGoal = async (categoryId) => {
        if (!currentGoal.trim()) return;
        const newData = { ...data };
        
        if (!newData.years[year]) newData.years[year] = { months: {} };
        if (!newData.years[year].months[selectedMonth]) newData.years[year].months[selectedMonth] = { goals: [], durations: [] };

        newData.years[year].months[selectedMonth].goals.push({
            id: uuidv4(),
            text: currentGoal,
            categoryId,
            completed: false,
            subGoals: []
        });

        await onUpdate(newData);
        setCurrentGoal("");
    };

    const toggleGoal = async (goalId) => {
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal) {
                goal.completed = !goal.completed;
                if (goal.completed && goal.subGoals) {
                    goal.subGoals.forEach(s => s.completed = true);
                }
            }
            await onUpdate(newData);
        }
    };
    
    const deleteGoal = async (goalId) => {
        const result = await Swal.fire({
            title: 'Delete this goal?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });
        
        if (result.isConfirmed) {
            const newData = { ...data };
            const mData = newData.years?.[year]?.months?.[selectedMonth];
            if (mData) {
                mData.goals = mData.goals.filter(g => g.id !== goalId);
                await onUpdate(newData);
                Swal.fire('Deleted', '', 'success');
            }
        }
    }

    const addDuration = async () => {
        if (!durationStart || !durationEnd || parseInt(durationStart) > parseInt(durationEnd)) return;
        
        const newData = { ...data };
         if (!newData.years[year]) newData.years[year] = { months: {} };
        if (!newData.years[year].months[selectedMonth]) newData.years[year].months[selectedMonth] = { goals: [], durations: [] };

        newData.years[year].months[selectedMonth].durations.push({
            id: uuidv4(),
            startDay: parseInt(durationStart),
            endDay: parseInt(durationEnd),
            subGoals: []
        });

        await onUpdate(newData);
        setShowDurationModal(false);
        setDurationStart("");
        setDurationEnd("");
    };

    const addSubGoal = async (durationId, text) => {
        if (!text.trim()) return;
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const duration = mData.durations.find(d => d.id === durationId);
            if (duration) {
                duration.subGoals.push({ id: uuidv4(), text, completed: false });
                await onUpdate(newData);
            }
        }
    };

    const addMonthSubGoal = async (goalId, text) => {
        if (!text.trim()) return;
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal) {
                if (!goal.subGoals) goal.subGoals = [];
                goal.subGoals.push({ id: uuidv4(), text, completed: false });
                await onUpdate(newData);
            }
        }
    };

    const toggleMonthSubGoal = async (goalId, subGoalId) => {
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal && goal.subGoals) {
                const sub = goal.subGoals.find(s => s.id === subGoalId);
                if (sub) {
                    sub.completed = !sub.completed;
                    
                    if (goal.subGoals.every(s => s.completed)) goal.completed = true;
                    else goal.completed = false;

                    await onUpdate(newData);
                }
            }
        }
    };

    const deleteMonthSubGoal = async (goalId, subGoalId) => {
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const goal = mData.goals.find(g => g.id === goalId);
            if (goal && goal.subGoals) {
                goal.subGoals = goal.subGoals.filter(s => s.id !== subGoalId);
                await onUpdate(newData);
            }
        }
    };
    
    const deleteSubGoal = async (durationId, subGoalId) => {
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const duration = mData.durations.find(d => d.id === durationId);
            if (duration) {
                duration.subGoals = duration.subGoals.filter(s => s.id !== subGoalId);
                await onUpdate(newData);
            }
        }
    }

    const toggleSubGoal = async (durationId, subGoalId) => {
         const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const duration = mData.durations.find(d => d.id === durationId);
            if (duration) {
                const sub = duration.subGoals.find(s => s.id === subGoalId);
                if (sub) sub.completed = !sub.completed;
                await onUpdate(newData);
            }
        }
    }

    const deleteDuration = async (id) => {
        const result = await Swal.fire({
            title: 'Delete this time block?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes'
        });
        if(result.isConfirmed) {
            const newData = { ...data };
            const mData = newData.years?.[year]?.months?.[selectedMonth];
            if (mData) {
                mData.durations = mData.durations.filter(d => d.id !== id);
                await onUpdate(newData);
            }
        }
    };

    const toggleDurationVisibility = async (id) => {
        const newData = { ...data };
        const mData = newData.years?.[year]?.months?.[selectedMonth];
        if (mData) {
            const duration = mData.durations.find(d => d.id === id);
            if (duration) {
                duration.hidden = !duration.hidden;
                await onUpdate(newData);
            }
        }
    };

    const progress = monthData.goals.length > 0 
        ? Math.round((monthData.goals.filter(g => g.completed).length / monthData.goals.length) * 100) 
        : 0;

    return (
        <div>
             {/* Month Selector */}
            <div className="flex overflow-x-auto gap-2 mb-8 pb-2 no-scrollbar">
                {months.map((m, idx) => (
                    <button
                        key={m}
                        onClick={() => setSelectedMonth(idx)}
                        className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                            selectedMonth === idx 
                                ? "bg-blue-600 text-white shadow-md shadow-blue-200" 
                                : "bg-white text-gray-600 hover:bg-gray-50 hover:text-blue-500"
                        }`}
                    >
                        {m}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Monthly Goals by Category */}
                <div className="lg:col-span-2 space-y-8">
                     {/* Progress Bar */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                         <div className="flex justify-between items-end mb-2">
                             <h3 className="font-bold text-gray-800">Monthly Progress</h3>
                             <span className="text-2xl font-bold text-blue-600">{progress}%</span>
                         </div>
                         <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                             <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-blue-500 rounded-full"
                             />
                         </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                             <h3 className="text-xl font-bold text-gray-800">Monthly Goals</h3>
                             <div className="flex gap-2">
                                 <input 
                                    className="border border-gray-200 rounded-lg px-3 py-1 text-sm outline-none focus:border-blue-500"
                                    placeholder="New Category..."
                                    value={newCategory}
                                    onChange={e => setNewCategory(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && addCategory()}
                                 />
                                 <button onClick={addCategory} className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-gray-600"><Plus size={16}/></button>
                             </div>
                        </div>

                        {data.categories.length === 0 && (
                            <div className="text-center py-10 text-gray-400">
                                <Tags size={32} className="mx-auto mb-2 opacity-50" />
                                <p>Add categories to start setting goals</p>
                            </div>
                        )}

                        <div className="space-y-6">
                            {data.categories.map(cat => {
                                const catGoals = monthData.goals.filter(g => g.categoryId === cat);
                                return (
                                    <div key={cat}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                                            {editingCategoryId === cat ? (
                                                <input 
                                                    className="font-bold text-gray-600 border-b border-blue-400 outline-none"
                                                    value={editCategoryText}
                                                    onChange={e => setEditCategoryText(e.target.value)}
                                                    onKeyDown={e => {
                                                        if (e.key === 'Enter') saveCategoryEdit(cat);
                                                        if (e.key === 'Escape') cancelEdit();
                                                    }}
                                                    onBlur={() => saveCategoryEdit(cat)}
                                                    autoFocus
                                                />
                                            ) : (
                                                <h4 
                                                    className="font-bold text-gray-600 cursor-pointer hover:text-blue-600"
                                                    onClick={() => startEditingCategory(cat)}
                                                    title="Click to rename"
                                                >
                                                    {cat}
                                                </h4>
                                            )}
                                        </div>
                                        <div className="space-y-2 pl-4 border-l-2 border-gray-100 ml-1">
                                            {catGoals.map(goal => {
                                                return (
                                                    <div key={goal.id} className="bg-white p-3 rounded-xl border border-gray-50 hover:border-blue-100 transition-colors group">
                                                        <div className="flex items-start gap-3">
                                                            <button onClick={() => toggleGoal(goal.id)} className={`mt-1 transition-colors ${goal.completed ? "text-green-500" : "text-gray-300 hover:text-gray-400"}`}>
                                                                {goal.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
                                                            </button>
                                                            <div className="flex-1">
                                                                <div className="flex justify-between items-start">
                                                                    {editingGoalId === goal.id ? (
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
                                                                    ) : (
                                                                        <span 
                                                                            className={`font-medium cursor-pointer hover:text-blue-600 ${goal.completed ? "text-gray-400 line-through" : "text-gray-800"}`}
                                                                            onClick={() => startEditingGoal(goal.id, goal.text)}
                                                                        >
                                                                            {goal.text}
                                                                        </span>
                                                                    )}
                                                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button onClick={() => toggleGoalExpansion(goal.id)} className="text-gray-400 hover:text-blue-500 p-1">
                                                                            <ChevronLeft size={16} className="transition-transform duration-200" style={{ transform: expandedGoals[goal.id] ? 'rotate(-90deg)' : 'rotate(90deg)' }} />
                                                                        </button>
                                                                        <button onClick={() => deleteGoal(goal.id)} className="text-gray-400 hover:text-red-500 p-1">
                                                                            <Trash2 size={16} />
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                <AnimatePresence>
                                                                    {expandedGoals[goal.id] && (
                                                                        <motion.div 
                                                                            initial={{ height: 0, opacity: 0 }}
                                                                            animate={{ height: "auto", opacity: 1 }}
                                                                            exit={{ height: 0, opacity: 0 }}
                                                                            className="mt-3 pl-4 border-l-2 border-gray-50 overflow-hidden"
                                                                        >
                                                                            <div className="space-y-2 mb-2">
                                                                                {goal.subGoals && goal.subGoals.map(sub => (
                                                                                    <div key={sub.id} className="flex items-center gap-2 group/sub">
                                                                                         <button onClick={() => toggleMonthSubGoal(goal.id, sub.id)} className={`transition-colors ${sub.completed ? "text-green-500" : "text-gray-300 hover:text-gray-400"}`}>
                                                                                            {sub.completed ? <CheckCircle size={14} /> : <Circle size={14} />}
                                                                                        </button>
                                                                                        {editingMonthGoalSubId === sub.id ? (
                                                                                            <input 
                                                                                                className="flex-1 text-sm px-2 py-0.5 border border-blue-400 rounded outline-none focus:ring-2 focus:ring-blue-300"
                                                                                                value={editText}
                                                                                                onChange={(e) => setEditText(e.target.value)}
                                                                                                onKeyDown={(e) => {
                                                                                                    if (e.key === 'Enter') saveMonthGoalSubEdit(goal.id, sub.id);
                                                                                                    if (e.key === 'Escape') cancelEdit();
                                                                                                }}
                                                                                                onBlur={() => saveMonthGoalSubEdit(goal.id, sub.id)}
                                                                                                autoFocus
                                                                                            />
                                                                                        ) : (
                                                                                            <span 
                                                                                                className={`text-sm cursor-pointer hover:text-blue-600 ${sub.completed ? "text-gray-400 line-through" : "text-gray-600"}`}
                                                                                                onClick={() => startEditingMonthGoalSub(sub.id, sub.text)}
                                                                                            >
                                                                                                {sub.text}
                                                                                            </span>
                                                                                        )}
                                                                                        <button onClick={() => deleteMonthSubGoal(goal.id, sub.id)} className="opacity-0 group-hover/sub:opacity-100 text-red-300 hover:text-red-500 transition-all p-0.5 ml-auto">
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
                                                                                        addMonthSubGoal(goal.id, e.currentTarget.value);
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
                                                );
                                            })}
                                            <div className="mt-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Plus size={16} className="text-gray-400" />
                                                    <input 
                                                        className="w-full bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400"
                                                        placeholder="Add goal..."
                                                        value={currentGoal}
                                                        onChange={e => setCurrentGoal(e.target.value)}
                                                        onKeyDown={e => {
                                                            if (e.key === 'Enter') {
                                                                addMonthGoal(cat);
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex justify-end mt-2">
                                                    <Button size="sm" onClick={() => addMonthGoal(cat)} disabled={!currentGoal.trim()}>Add</Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Column: Durations */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                             <h3 className="text-xl font-bold text-gray-800">Time Blocks</h3>
                             <button onClick={() => setShowDurationModal(true)} className="flex items-center gap-1 text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium">
                                <Plus size={16} /> New Block
                             </button>
                        </div>

                        <div className="space-y-4">
                            {monthData.durations.filter(d => !d.hidden).sort((a,b) => a.startDay - b.startDay).map(duration => (
                                <motion.div 
                                    key={duration.id}
                                    layout
                                    className="bg-gray-50 rounded-xl p-4 border border-gray-200 group/block"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-gray-700 bg-white px-2 py-1 rounded border border-gray-100 shadow-sm">
                                            <Calendar size={14} className="text-blue-500" />
                                            Day {duration.startDay} - {duration.endDay}
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover/block:opacity-100 transition-opacity">
                                            <button onClick={() => toggleDurationVisibility(duration.id)} className="text-gray-400 hover:text-blue-500 p-1" title="Hide Block">
                                                <Circle size={14} className="fill-blue-100" />
                                            </button>
                                            <button onClick={() => deleteDuration(duration.id)} className="text-gray-400 hover:text-red-500 p-1">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2 mb-3">
                                        {duration.subGoals.map(sub => (
                                            <div key={sub.id} className="flex items-start gap-2 text-sm group">
                                                <button onClick={() => toggleSubGoal(duration.id, sub.id)} className={`mt-0.5 ${sub.completed ? "text-green-500" : "text-gray-300 hover:text-gray-400"}`}>
                                                    {sub.completed ? <CheckCircle size={14} /> : <Circle size={14} />}
                                                </button>
                                                {editingSubGoalId === sub.id ? (
                                                    <input 
                                                        className="flex-1 text-sm px-2 py-0.5 border border-blue-400 rounded outline-none focus:ring-2 focus:ring-blue-300"
                                                        value={editText}
                                                        onChange={(e) => setEditText(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') saveSubGoalEdit(duration.id, sub.id);
                                                            if (e.key === 'Escape') cancelEdit();
                                                        }}
                                                        onBlur={() => saveSubGoalEdit(duration.id, sub.id)}
                                                        autoFocus
                                                    />
                                                ) : (
                                                    <span 
                                                        className={`cursor-pointer hover:text-blue-600 ${sub.completed ? "text-gray-400 line-through" : "text-gray-700"}`}
                                                        onClick={() => startEditingSubGoal(sub.id, sub.text)}
                                                    >
                                                        {sub.text}
                                                    </span>
                                                )}
                                                <button 
                                                    onClick={() => deleteSubGoal(duration.id, sub.id)}
                                                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1 ml-auto"
                                                    title="Delete Task"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-200">
                                        <Plus size={14} className="text-gray-400" />
                                        <input 
                                            className="w-full bg-transparent outline-none text-sm text-gray-600 placeholder-gray-400"
                                            placeholder="Add task..."
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') {
                                                    addSubGoal(duration.id, e.currentTarget.value);
                                                    e.currentTarget.value = "";
                                                }
                                            }}
                                        />
                                    </div>
                                </motion.div>
                            ))}
                            
                            {monthData.durations.filter(d => !d.hidden).length === 0 && (
                                <p className="text-center text-gray-400 text-sm py-4">No active time blocks.</p>
                            )}

                            {/* Hidden Blocks Section */}
                            {monthData.durations.some(d => d.hidden) && (
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <Circle size={10} className="fill-gray-200" /> Hidden Blocks
                                    </h4>
                                    <div className="space-y-3 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
                                        {monthData.durations.filter(d => d.hidden).map(duration => (
                                            <div key={duration.id} className="bg-white p-3 rounded-lg border border-gray-100 flex justify-between items-center text-xs">
                                                <span className="font-medium text-gray-500">Day {duration.startDay} - {duration.endDay} ({duration.subGoals.length} tasks)</span>
                                                <div className="flex gap-2">
                                                    <button onClick={() => toggleDurationVisibility(duration.id)} className="text-blue-400 hover:text-blue-600 font-bold uppercase text-[10px]">Unhide</button>
                                                    <button onClick={() => deleteDuration(duration.id)} className="text-red-400 hover:text-red-600"><Trash2 size={12}/></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showDurationModal && (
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
                            className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl"
                        >
                            <h3 className="text-lg font-bold mb-4">Add Time Block</h3>
                            <div className="flex gap-4 mb-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Start Day</label>
                                    <input 
                                        type="number" min="1" max="31" 
                                        className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:border-blue-500"
                                        value={durationStart}
                                        onChange={e => setDurationStart(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">End Day</label>
                                    <input 
                                        type="number" min="1" max="31" 
                                        className="w-full border border-gray-200 rounded-lg p-2 outline-none focus:border-blue-500"
                                        value={durationEnd}
                                        onChange={e => setDurationEnd(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <Button variant="ghost" onClick={() => setShowDurationModal(false)}>Cancel</Button>
                                <Button onClick={addDuration}>Create Block</Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
