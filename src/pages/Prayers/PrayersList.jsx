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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Prayer Tracker</h1>
          <p className="text-gray-500">Keep track of your daily prayers & sunnah</p>
        </div>
        
        <div className="flex items-center space-x-4 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
          <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
            <ChevronLeft size={20} className="text-gray-500" />
          </button>
          <span className="font-semibold text-gray-700 min-w-[140px] text-center">
            {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
          <button onClick={() => changeDate(1)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
            <ChevronRight size={20} className="text-gray-500" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">الصلاة المفروضة</p>
            <p className="text-2xl font-bold text-gray-900">{stats.obligatoryCount}/5</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600">
            <Calculator size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">سنة</p>
            <p className="text-2xl font-bold text-gray-900">{stats.sunnahCount}/3</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold text-gray-800">Daily Checklist</h3>
        </div>
        
        <div className="divide-y divide-gray-50">
          {PRAYERS.map((prayer) => (
            <button
              key={prayer.id}
              onClick={() => togglePrayer(prayer.id)}
              className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors group"
            >
              <div className="flex items-center space-x-4 text-left">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                  dayData[prayer.id] === true
                    ? (prayer.type === "obligatory" ? "bg-green-100 text-green-600" : "bg-purple-100 text-purple-600")
                    : dayData[prayer.id] === false
                    ? "bg-red-100 text-red-600"
                    : "bg-gray-50 text-gray-400"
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
                    dayData[prayer.id] === true ? "text-gray-900" : 
                    dayData[prayer.id] === false ? "text-red-600" : 
                    "text-gray-600"
                  }`}>
                    {prayer.name}
                  </h4>
                  {prayer.label && (
                    <p className="text-sm text-gray-400 font-arabic">{prayer.label}</p>
                  )}
                </div>
              </div>
              
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-colors ${
                dayData[prayer.id] === false 
                  ? "bg-red-50 text-red-600"
                  : prayer.type === "obligatory" 
                  ? "bg-blue-50 text-blue-600" 
                  : "bg-purple-50 text-purple-600"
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
