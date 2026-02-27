import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Layers, Monitor, Lock } from "lucide-react";
import { db } from "../../lib/db";
import { CoursSection } from "./CoursSection";
import { TDTPSection } from "./TDTPSection";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

export const ModuleDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [module, setModule] = useState(null);
    const [activeTab, setActiveTab] = useState("cours");
    const [isLoading, setIsLoading] = useState(true);
    const [isEditMode, setIsEditMode] = useState(false);
    const [universityPassword, setUniversityPassword] = useState(null);

    const loadModule = async () => {
        const data = await db.read();
        setUniversityPassword(data?.settings?.sectionPasswords?.university || null);
        if (data && data.university && data.university.modules) {
            const found = data.university.modules.find(m => m.id === id);
            setModule(found);
        }
        setIsLoading(false);
    };

    useEffect(() => { loadModule(); }, [id]);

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

    const handleUpdate = async (updatedModule) => {
        const data = await db.read();
        if (data && data.university && data.university.modules) {
            const index = data.university.modules.findIndex(m => m.id === id);
            if (index !== -1) {
                data.university.modules[index] = updatedModule;
                await db.write(data);
                setModule(updatedModule);
            }
        }
    };

    if (isLoading) return <div className="p-8 text-center text-theme-muted">Loading module...</div>;
    if (!module) return <div className="p-8 text-center text-red-500">Module not found</div>;

    return (
        <div className="pb-20">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => navigate("/university")} className="flex items-center text-theme-muted hover:text-theme-main transition-colors font-medium">
                    <ArrowLeft size={20} className="mr-1" /> Back to Modules
                </button>
                
                <button 
                    onClick={handleToggleMode}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm border ${
                        isEditMode 
                        ? "bg-green-100 text-green-700 border-green-200" 
                        : "bg-theme-sidebar text-theme-muted border-theme-base hover:bg-theme-accent"
                    }`}
                >
                    {isEditMode ? "EDIT MODE ACTIVE" : "READ MODE"}
                    {!isEditMode && <Lock size={12} />}
                </button>
            </div>

            <header className="mb-8">
                <div className="flex items-start gap-4 mb-6">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm ${module.color || 'bg-blue-50 text-blue-600'}`}>
                        <BookOpen size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-theme-main">{module.name}</h1>
                        <p className="text-theme-muted text-lg">{module.code}</p>
                    </div>
                </div>

                <div className="flex gap-2 border-b border-theme-base">
                    <TabButton 
                        active={activeTab === "cours"} 
                        onClick={() => setActiveTab("cours")} 
                        icon={BookOpen} 
                        label="Cours" 
                    />
                    <TabButton 
                        active={activeTab === "td"} 
                        onClick={() => setActiveTab("td")} 
                        icon={Layers} 
                        label="TD" 
                    />
                    <TabButton 
                        active={activeTab === "tp"} 
                        onClick={() => setActiveTab("tp")} 
                        icon={Monitor} 
                        label="TP" 
                    />
                </div>
            </header>

            <div className="min-h-[400px]">
                {activeTab === "cours" && <CoursSection module={module} onUpdate={handleUpdate} isEditMode={isEditMode} />}
                {activeTab === "td" && <TDTPSection module={module} type="td" onUpdate={handleUpdate} isEditMode={isEditMode} />}
                {activeTab === "tp" && <TDTPSection module={module} type="tp" onUpdate={handleUpdate} isEditMode={isEditMode} />}
            </div>
        </div>
    );
};

const TabButton = ({ active, onClick, icon: Icon, label }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-3 font-medium transition-all relative ${
            active ? "text-theme-primary" : "text-theme-muted hover:text-theme-main hover:bg-theme-sidebar rounded-t-lg"
        }`}
    >
        <Icon size={18} />
        {label}
        {active && (
            <motion.div 
                layoutId="active-tab"
                className="absolute bottom-0 left-0 w-full h-0.5 bg-theme-primary"
            />
        )}
    </button>
);
