import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Layout, Calendar } from "lucide-react";
import { db } from "../../lib/db";
import { YearlyGoals } from "./YearlyGoals";
import { MonthlyGoals } from "./MonthlyGoals";
import { clsx } from "clsx";

export const GoalsDashboard = () => {
    const [year, setYear] = useState(new Date().getFullYear());
    const [data, setData] = useState({ categories: [], years: {} });
    const [activeTab, setActiveTab] = useState("monthly"); // 'yearly' or 'monthly'

    const loadData = async () => {
        const dbData = await db.read();
        if (dbData) {
           if (!dbData.goals) dbData.goals = { categories: [], years: {} };
           setData(dbData.goals);
        }
    };

    useEffect(() => { loadData(); }, []);

    const saveData = async (newData) => {
        const dbData = await db.read();
        if (dbData) {
            dbData.goals = newData;
            await db.write(dbData);
            setData(newData);
        }
    };

    return (
        <div className="pb-20">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Goals & Focus</h1>
                    <p className="text-gray-500">Design your year, month by month</p>
                </div>
                
                <div className="flex items-center gap-4 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
                    <button onClick={() => setYear(year - 1)} className="p-2 hover:bg-gray-100 rounded-lg"><ChevronLeft size={20} /></button>
                    <span className="text-xl font-bold font-mono">{year}</span>
                    <button onClick={() => setYear(year + 1)} className="p-2 hover:bg-gray-100 rounded-lg"><ChevronRight size={20} /></button>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="flex gap-4 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-gray-100 w-fit">
                <button 
                    onClick={() => setActiveTab("yearly")}
                    className={clsx(
                        "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all",
                        activeTab === "yearly" ? "bg-blue-600 text-white shadow-md" : "text-gray-500 hover:bg-gray-50"
                    )}
                >
                    <Layout size={20} />
                    Yearly Goals
                </button>
                <button 
                    onClick={() => setActiveTab("monthly")}
                    className={clsx(
                        "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all",
                        activeTab === "monthly" ? "bg-blue-600 text-white shadow-md" : "text-gray-500 hover:bg-gray-50"
                    )}
                >
                    <Calendar size={20} />
                    Monthly Goals
                </button>
            </div>

            {/* Content Area */}
            {activeTab === "yearly" ? (
                <YearlyGoals data={data} year={year} onUpdate={saveData} />
            ) : (
                <MonthlyGoals data={data} year={year} onUpdate={saveData} />
            )}
        </div>
    );
};

