import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Plus, Trash2, ChevronRight } from "lucide-react";
import { db } from "../../lib/db";
import { Button } from "../../components/Button";
import Swal from "sweetalert2";

export const YearProgressList = () => {
  const [years, setYears] = useState([]);
  const [newYear, setNewYear] = useState(new Date().getFullYear().toString());

  useEffect(() => {
    loadYears();
  }, []);

  const loadYears = async () => {
    const data = await db.read();
    if (data?.yearProgress?.years) {
      setYears(Object.keys(data.yearProgress.years).sort((a, b) => b - a));
    }
  };

  const handleAddYear = async (e) => {
    e.preventDefault();
    if (!newYear) return;

    const data = await db.read();
    if (!data.yearProgress) data.yearProgress = { years: {} };
    if (!data.yearProgress.years) data.yearProgress.years = {};
    
    if (data.yearProgress.years[newYear]) {
      Swal.fire("Error", "This year already exists", "error");
      return;
    }

    data.yearProgress.years[newYear] = {
      months: Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        name: new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date(2000, i, 1)),
        tasks: []
      }))
    };

    await db.write(data);
    setNewYear("");
    loadYears();
    Swal.fire("Success", `Year ${newYear} added!`, "success");
  };

  const handleDeleteYear = async (year) => {
    const result = await Swal.fire({
      title: `Delete ${year}?`,
      text: "All data for this year will be permanently removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, delete it"
    });

    if (result.isConfirmed) {
      const data = await db.read();
      if (data?.yearProgress?.years) {
        delete data.yearProgress.years[year];
        await db.write(data);
        loadYears();
      }
    }
  };

  return (
    <div>
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-theme-main mb-2">Year Progress</h1>
          <p className="text-theme-muted">Track your journey year by year</p>
        </div>
        
        <form onSubmit={handleAddYear} className="flex gap-2">
          <input
            type="number"
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            placeholder="Year"
            className="px-4 py-2 rounded-xl border border-theme-base bg-theme-sidebar text-theme-main outline-none focus:ring-2 focus:ring-theme-primary/30 w-32"
          />
          <Button type="submit" className="bg-theme-primary text-white">
            <Plus size={20} className="mr-2" /> Add Year
          </Button>
        </form>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {years.map((year) => (
          <motion.div
            key={year}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-theme-sidebar p-6 rounded-2xl border border-theme-base shadow-sm hover:shadow-md transition-all group relative"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-theme-primary/10 flex items-center justify-center text-theme-primary">
                <Calendar size={24} />
              </div>
              <button 
                onClick={() => handleDeleteYear(year)}
                className="p-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <h3 className="text-2xl font-bold text-theme-main mb-1">{year}</h3>
            <p className="text-theme-muted text-sm mb-6">Yearly overview and monthly logs</p>
            
            <Link to={`/year-progress/${year}`}>
              <Button className="w-full bg-theme-primary/10 text-theme-primary hover:bg-theme-primary hover:text-white border-none group/btn">
                View Progress <ChevronRight size={18} className="ml-2 transition-transform group-hover/btn:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        ))}
        
        {years.length === 0 && (
          <div className="col-span-full py-20 text-center bg-theme-sidebar rounded-3xl border-2 border-dashed border-theme-base">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-theme-muted">No years added yet. Start by adding a year above.</p>
          </div>
        )}
      </div>
    </div>
  );
};
