import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, Calculator, XCircle } from "lucide-react";
import { db } from "../../lib/db";

const PRAYERS = [
  { id: "sunnah_fajr", name: "Sunnah al-Fajr", type: "sunnah", label: "سنة الفجر" },
  { id: "fajr", name: "Fajr", type: "obligatory" },
  { id: "duha", name: "Salat al-Duha", type: "sunnah", label: "صلاة الضحى" },
  { id: "dhuhr", name: "Dhuhr", type: "obligatory" },
  { id: "asr", name: "Asr", type: "obligatory" },
  { id: "maghrib", name: "Maghrib", type: "obligatory" },
  { id: "isha", name: "Isha", type: "obligatory" },
  { id: "qiyam", name: "Qiyam al-Layl", type: "sunnah", label: "قيام الليل" },
];

export const PrayersList = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dayData, setDayData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    setLoading(true);
    const data = await db.read();
    const entry = data?.prayers?.find(p => p.date === selectedDate);
    setDayData(entry?.completed || {});
    setLoading(false);
  };

  const togglePrayer = async (prayerId) => {
    const data = await db.read();
    const prayers = [...(data.prayers || [])];
    const index = prayers.findIndex(p => p.date === selectedDate);
    
    // Cycle logic: null -> true (Prayed) -> false (Not Prayed) -> null (Not Set)
    let nextState;
    if (dayData[prayerId] === true) {
      nextState = false;
    } else if (dayData[prayerId] === false) {
      nextState = null;
    } else {
      nextState = true;
    }

    const newCompleted = { ...dayData, [prayerId]: nextState };
    setDayData(newCompleted);

    if (index > -1) {
      prayers[index].completed = newCompleted;
    } else {
      prayers.push({ date: selectedDate, completed: newCompleted });
    }

    data.prayers = prayers;
    await db.write(data);
  };

  const changeDate = (days) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  const getStats = () => {
    const obligatoryCount = PRAYERS.filter(p => p.type === "obligatory" && dayData[p.id] === true).length;
    const sunnahCount = PRAYERS.filter(p => p.type === "sunnah" && dayData[p.id] === true).length;
    return { obligatoryCount, sunnahCount };
  };

  const stats = getStats();

  return (
    <div className="max-w-4xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-theme-main mb-2">Prayer Tracker</h1>
          <p className="text-theme-muted">Keep track of your daily prayers & sunnah</p>
        </div>
        
        <div className="flex items-center space-x-4 bg-theme-sidebar p-2 rounded-2xl shadow-sm border border-theme-base">
          <button onClick={() => changeDate(-1)} className="p-2 hover:bg-theme-accent rounded-xl transition-colors">
            <ChevronLeft size={20} className="text-theme-muted" />
          </button>
          <span className="font-semibold text-theme-main min-w-[140px] text-center">
            {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
          <button onClick={() => changeDate(1)} className="p-2 hover:bg-theme-accent rounded-xl transition-colors">
            <ChevronRight size={20} className="text-theme-muted" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-theme-sidebar/50 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-theme-base flex items-center space-x-4">
          <div className="w-12 h-12 bg-theme-primary/10 rounded-2xl flex items-center justify-center text-theme-primary transition-colors">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-theme-muted font-arabic">الصلاة المفروضة</p>
            <p className="text-2xl font-bold text-theme-main">{stats.obligatoryCount}/5</p>
          </div>
        </div>
        <div className="bg-theme-sidebar/50 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-theme-base flex items-center space-x-4">
          <div className="w-12 h-12 bg-theme-primary/10 rounded-2xl flex items-center justify-center text-theme-primary transition-colors">
            <Calculator size={24} />
          </div>
          <div>
            <p className="text-sm text-theme-muted font-arabic">سنة</p>
            <p className="text-2xl font-bold text-theme-main">{stats.sunnahCount}/3</p>
          </div>
        </div>
      </div>

      <div className="bg-theme-sidebar rounded-3xl shadow-sm border border-theme-base overflow-hidden">
        <div className="p-6 border-b border-theme-base bg-theme-sidebar">
          <h3 className="font-bold text-theme-main">Daily Checklist</h3>
        </div>
        
        <div className="divide-y divide-theme-base">
          {PRAYERS.map((prayer) => (
            <button
              key={prayer.id}
              onClick={() => togglePrayer(prayer.id)}
              className="w-full flex items-center justify-between p-6 hover:bg-theme-accent/50 transition-colors group"
            >
              <div className="flex items-center space-x-4 text-left">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  dayData[prayer.id] === true
                    ? "bg-theme-primary/20 text-theme-primary shadow-sm"
                    : dayData[prayer.id] === false
                    ? "bg-red-100 text-red-600"
                    : "bg-theme-accent/50 text-theme-muted"
                }`}>
                  {dayData[prayer.id] === true ? (
                    <CheckCircle2 size={20} />
                  ) : dayData[prayer.id] === false ? (
                    <XCircle size={20} />
                  ) : (
                    <Circle size={20} />
                  )}
                </div>
                <div>
                  <h4 className={`font-semibold transition-colors ${
                    dayData[prayer.id] === true ? "text-theme-main" : 
                    dayData[prayer.id] === false ? "text-red-600" : 
                    "text-theme-muted"
                  }`}>
                    {prayer.name}
                  </h4>
                  {prayer.label && (
                    <p className="text-sm text-theme-muted/70 font-arabic">{prayer.label}</p>
                  )}
                </div>
              </div>
              
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-colors ${
                dayData[prayer.id] === false 
                  ? "bg-red-50 text-red-600"
                  : "bg-theme-primary/10 text-theme-primary border border-theme-primary/20"
              }`}>
                {dayData[prayer.id] === false ? "لم أصلي" : (prayer.type === "obligatory" ? "الصلاة المفروضة" : "سنة")}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
