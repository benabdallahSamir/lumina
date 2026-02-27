import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronLeft, Calendar as CalendarIcon, ArrowRight } from "lucide-react";
import { db } from "../../lib/db";

export const YearDetail = () => {
  const { year } = useParams();
  const [months, setMonths] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await db.read();
      if (data?.yearProgress?.years[year]) {
        setMonths(data.yearProgress.years[year].months);
      }
    };
    loadData();
  }, [year]);

  return (
    <div>
      <header className="mb-8">
        <Link to="/year-progress" className="text-theme-primary flex items-center gap-1 text-sm font-medium mb-4 hover:underline">
          <ChevronLeft size={16} /> Back to years
        </Link>
        <h1 className="text-3xl font-bold text-theme-main mb-2">Year {year}</h1>
        <p className="text-theme-muted">Monthly activity and progress</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {months.map((month) => (
          <Link key={month.id} to={`/year-progress/${year}/${month.id}`}>
            <motion.div 
              whileHover={{ scale: 1.02, y: -4 }}
              className="bg-theme-sidebar p-6 rounded-2xl border border-theme-base shadow-sm hover:shadow-md transition-all h-full flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-theme-primary uppercase tracking-wider bg-theme-primary/10 px-2 py-1 rounded">Month {month.id}</span>
                  <CalendarIcon size={18} className="text-gray-300 group-hover:text-theme-primary transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-theme-main mb-2">{month.name}</h3>
                <p className="text-theme-muted text-sm">
                  {month.tasks?.length || 0} tasks recorded
                </p>
              </div>
              
              <div className="mt-6 flex items-center text-theme-primary font-medium text-sm group-hover:gap-2 transition-all">
                View Tasks <ArrowRight size={16} className="ml-1" />
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  );
};
