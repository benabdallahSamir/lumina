import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Calendar = ({ selectedDate, onDateSelect, entryDates = [] }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate || new Date()));

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const days = [];
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-12 w-12" />);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isSelected = selectedDate === dateStr;
    const hasEntry = entryDates.includes(dateStr);
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    days.push(
      <motion.button
        key={d}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onDateSelect(dateStr)}
        className={`h-12 w-12 rounded-xl flex flex-col items-center justify-center relative transition-colors ${
          isSelected 
            ? 'bg-theme-primary text-white shadow-lg' 
            : 'hover:bg-theme-accent text-theme-main'
        } ${isToday && !isSelected ? 'border-2 border-theme-base' : ''}`}
      >
        <span className="text-sm font-semibold">{d}</span>
        {hasEntry && !isSelected && (
          <div className="absolute bottom-1.5 w-1.5 h-1.5 bg-theme-primary rounded-full" />
        )}
      </motion.button>
    );
  }

  return (
    <div className="bg-theme-sidebar/80 backdrop-blur-md rounded-3xl p-6 shadow-xl border border-white/20 select-none">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-theme-main">
          {monthNames[month]} {year}
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={handlePrevMonth}
            className="p-2 hover:bg-theme-accent rounded-xl transition-colors text-theme-main"
          >
            <ChevronLeft size={20} />
          </button>
          <button 
            onClick={handleNextMonth}
            className="p-2 hover:bg-theme-accent rounded-xl transition-colors text-theme-main"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="h-10 flex items-center justify-center text-xs font-bold text-gray-400 uppercase tracking-widest">
            {day}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={`${month}-${year}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-7 gap-2"
        >
          {days}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
