import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Book, MoreVertical, Trash2, Edit2, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from "uuid";
import { Button } from "../../components/Button";
import Swal from 'sweetalert2';

const colors = [
    "bg-red-50 text-red-600 border-red-200",
    "bg-orange-50 text-orange-600 border-orange-200",
    "bg-amber-50 text-amber-600 border-amber-200",
    "bg-green-50 text-green-600 border-green-200",
    "bg-emerald-50 text-emerald-600 border-emerald-200",
    "bg-teal-50 text-teal-600 border-teal-200",
    "bg-cyan-50 text-cyan-600 border-cyan-200",
    "bg-blue-50 text-blue-600 border-blue-200",
    "bg-indigo-50 text-indigo-600 border-indigo-200",
    "bg-violet-50 text-violet-600 border-violet-200",
    "bg-purple-50 text-purple-600 border-purple-200",
    "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200",
    "bg-pink-50 text-pink-600 border-pink-200",
    "bg-rose-50 text-rose-600 border-rose-200",
];

export const ModulesList = () => {
    const [modules, setModules] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newModule, setNewModule] = useState({ name: "", code: "", color: colors[0] });
    const [isEditMode, setIsEditMode] = useState(false);
    const [universityPassword, setUniversityPassword] = useState(null);

    const loadModules = async () => {
        const data = await db.read();
        setUniversityPassword(data?.settings?.sectionPasswords?.university || null);
        if (data && data.university && data.university.modules) {
            setModules(data.university.modules);
        } else {
             // Initialize if not exists
             if (data) {
                 if (!data.university) data.university = { modules: [] };
                 await db.write(data);
                 setModules([]);
             }
        }
    };

    const handleToggleMode = async () => {
        if (isEditMode) {
            setIsEditMode(false);
            return;
        }

        if (!universityPassword) {
            setIsEditMode(true);
            return;
        }

        const { value: password } = await Swal.fire({
            title: 'Unlock Edit Mode',
            input: 'password',
            inputLabel: 'Enter university section password',
            inputPlaceholder: 'Password',
            showCancelButton: true,
            confirmButtonText: 'Unlock',
            cancelButtonText: 'Cancel'
        });

        if (password === universityPassword) {
            setIsEditMode(true);
            Swal.fire({
                icon: 'success',
                title: 'Editor Unlocked',
                timer: 1000,
                showConfirmButton: false
            });
        } else if (password !== undefined) {
            Swal.fire('Error', 'Incorrect password', 'error');
        }
    };

    useEffect(() => { loadModules(); }, []);

    const addModule = async () => {
        if (!newModule.name.trim()) return;

        const data = await db.read();
        if (!data.university) data.university = { modules: [] };
        
        const module = {
            id: uuidv4(),
            name: newModule.name,
            code: newModule.code,
            color: newModule.color,
            sections: {
                cours: { chapters: [] },
                td: { series: [] },
                tp: { labs: [] }
            }
        };

        data.university.modules.push(module);
        await db.write(data);
        setModules(data.university.modules);
        setShowModal(false);
        setNewModule({ name: "", code: "", color: colors[0] });
    };

    const deleteModule = async (id, e) => {
        e.preventDefault(); // Prevent navigation
        
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            const data = await db.read();
            if (data.university && data.university.modules) {
                data.university.modules = data.university.modules.filter(m => m.id !== id);
                await db.write(data);
                setModules(data.university.modules);
                Swal.fire(
                    'Deleted!',
                    'Your module has been deleted.',
                    'success'
                );
            }
        }
    };

    return (
        <div className="pb-20">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-theme-main mb-2">University Modules</h1>
                    <div className="flex items-center gap-4">
                        <p className="text-theme-muted">Manage your studies</p>
                        <button 
                            onClick={handleToggleMode}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                                isEditMode 
                                ? "bg-green-100 text-green-700 border border-green-200" 
                                : "bg-theme-sidebar text-theme-muted border border-theme-base hover:bg-theme-accent"
                            }`}
                        >
                            {isEditMode ? "EDIT MODE ACTIVE" : "READ MODE"}
                            <Lock size={12} className={isEditMode ? "hidden" : "block"} />
                        </button>
                    </div>
                </div>
                {isEditMode && (
                    <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
                        <Plus size={20} /> Add Module
                    </Button>
                )}
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {modules.map(module => (
                    <Link to={`/university/${module.id}`} key={module.id} className="block group">
                        <motion.div 
                            whileHover={{ y: -4 }}
                            className={`h-full p-6 rounded-2xl border transition-all ${module.color.replace('bg-', 'hover:bg-opacity-80 bg-opacity-40 ')} bg-theme-sidebar shadow-sm hover:shadow-md relative border-theme-base`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${module.color}`}>
                                    <Book size={24} />
                                </div>
                                {isEditMode && (
                                    <button onClick={(e) => deleteModule(module.id, e)} className="p-2 text-theme-muted hover:text-red-500 rounded-full hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100">
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                            
                            <h3 className="text-xl font-bold text-theme-main mb-1">{module.name}</h3>
                            <p className="text-sm font-medium text-theme-muted uppercase tracking-wider">{module.code}</p>
                            
                            <div className="mt-6 flex gap-2">
                                <span className="text-xs px-2 py-1 rounded-md bg-theme-main/50 border border-theme-base text-theme-main">
                                    {module.sections?.cours?.chapters?.length || 0} Chapters
                                </span>
                                <span className="text-xs px-2 py-1 rounded-md bg-theme-main/50 border border-theme-base text-theme-main">
                                    {module.sections?.td?.series?.length || 0} TD
                                </span>
                                <span className="text-xs px-2 py-1 rounded-md bg-theme-main/50 border border-theme-base text-theme-main">
                                    {module.sections?.tp?.labs?.length || 0} TP
                                </span>
                            </div>
                        </motion.div>
                    </Link>
                ))}
                
                {modules.length === 0 && (
                    <div className="col-span-full text-center py-20 bg-theme-sidebar/50 backdrop-blur-md rounded-3xl border border-dashed border-theme-base">
                        <div className="w-16 h-16 bg-theme-sidebar rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-theme-base">
                            <Book size={32} className="text-theme-muted" />
                        </div>
                        <h3 className="text-lg font-bold text-theme-main mb-2">No modules yet</h3>
                        <p className="text-theme-muted mb-6 font-medium">Add your university modules to start organizing your studies</p>
                        {isEditMode? (
                            <Button variant="outline" onClick={() => setShowModal(true)}>Create First Module</Button>
                        ) : (
                            <Button variant="outline" onClick={handleToggleMode}>Unlock Edit Mode</Button>
                        )}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-theme-sidebar rounded-2xl w-full max-w-md p-6 shadow-xl border border-theme-base"
                        >
                            <h3 className="text-xl font-bold mb-6 text-theme-main">Add New Module</h3>
                            
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-sm font-bold text-theme-muted mb-1">Module Name</label>
                                    <input 
                                        className="w-full bg-theme-accent/50 text-theme-main px-4 py-2 rounded-xl border border-theme-base outline-none focus:ring-2 focus:ring-theme-primary"
                                        placeholder="e.g. Algorithmic"
                                        value={newModule.name}
                                        onChange={e => setNewModule({...newModule, name: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-theme-muted mb-1">Code (Optional)</label>
                                    <input 
                                        className="w-full bg-theme-accent/50 text-theme-main px-4 py-2 rounded-xl border border-theme-base outline-none focus:ring-2 focus:ring-theme-primary"
                                        placeholder="e.g. CS101"
                                        value={newModule.code}
                                        onChange={e => setNewModule({...newModule, code: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-theme-muted mb-2">Color Theme</label>
                                    <div className="flex flex-wrap gap-2">
                                        {colors.map(c => (
                                            <button 
                                                key={c}
                                                onClick={() => setNewModule({...newModule, color: c})}
                                                className={`w-8 h-8 rounded-full border-2 ${c} ${newModule.color === c ? 'ring-2 ring-offset-2 ring-theme-primary' : ''}`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                                <Button onClick={addModule}>Create Module</Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
