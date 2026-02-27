import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, PenTool, Target, Calendar } from "lucide-react";
import { db } from "../lib/db";

const StatCard = ({ icon: Icon, label, value, color, to }) => (
  <Link to={to} className="block">
    <motion.div 
      whileHover={{ y: -5 }}
      className={`p-6 rounded-2xl bg-white shadow-sm border border-gray-100 hover:shadow-md transition-all h-full`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        <Icon className="text-white" size={24} />
      </div>
      <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
      <p className="text-gray-500 font-medium">{label}</p>
    </motion.div>
  </Link>
);

export const Dashboard = () => {
  const [stats, setStats] = useState({ diaries: 0, poems: 0, goals: 0 });

  useEffect(() => {
    const loadStats = async () => {
      const data = await db.read();
      if (data) {
        setStats({
          diaries: data.diaries.length,
          poems: data.poems.length,
          goals: Object.keys(data.goals.years).length // simplistic metric
        });
      }
    };
    loadStats();
  }, []);

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-500">Overview of your personal space</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          icon={BookOpen} 
          label="Journal Entries" 
          value={stats.diaries} 
          color="bg-blue-500" 
          to="/diaries" 
        />
        <StatCard 
          icon={PenTool} 
          label="Poems Written" 
          value={stats.poems} 
          color="bg-purple-500" 
          to="/poems" 
        />
        <StatCard 
          icon={Target} 
          label="Active Goals" 
          value={stats.goals} 
          color="bg-orange-500" 
          to="/goals" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-gray-400" />
            Recent Activity
          </h3>
          <div className="flex items-center justify-center h-48 text-gray-400">
            No recent activity
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-sm text-white">
          <h3 className="text-lg font-bold mb-2">Quote of the Day</h3>
          <p className="italic opacity-90 text-lg">"The only way to achieve the impossible is to believe it is possible."</p>
          <p className="mt-4 text-sm opacity-75">- Charles Kingsleigh</p>
        </div>
      </div>
    </div>
  );
};
