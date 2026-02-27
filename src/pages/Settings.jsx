import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Palette, Image as ImageIcon, Check, X, ChevronRight, Grid } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { Button } from "../components/Button";
import { db } from "../lib/db";
import Swal from "sweetalert2";

export const Settings = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [theme, setTheme] = useState("default");
  const [background, setBackground] = useState("none");
  const [isBgSelectorOpen, setIsBgSelectorOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const loadSettings = async () => {
      const data = await db.read();
      if (data?.settings) {
        setTheme(data.settings.theme || "default");
        setBackground(data.settings.background || "none");
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async (newData) => {
    const data = await db.read();
    const updatedData = { ...data, settings: { ...data.settings, ...newData } };
    const success = await db.write(updatedData);
    if (success) {
      window.dispatchEvent(new Event('settings-updated'));
    }
    return success;
  };

  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme);
    await saveSettings({ theme: newTheme });
  };

  const handleBackgroundChange = async (newBg) => {
    setBackground(newBg);
    await saveSettings({ background: newBg });
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const data = await db.read();
    if (!data) return;

    if (data.settings.password !== currentPassword) {
      setMessage({ type: "error", text: "Current password is incorrect" });
      return;
    }

    if (newPassword.length < 4) {
      setMessage({ type: "error", text: "New password must be at least 4 characters" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    data.settings.password = newPassword;
    const success = await db.write(data);
    
    if (success) {
      setMessage({ type: "success", text: "Password updated successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setMessage({ type: "error", text: "Failed to update password" });
    }
  };

  const themes = [
    { id: 'default', name: 'Default Blue', color: 'bg-blue-600' },
    { id: 'dark', name: 'Midnight Dark', color: 'bg-slate-900' },
    { id: 'lavender', name: 'Lavender Dream', color: 'bg-violet-500' },
    { id: 'ocean', name: 'Ocean Breeze', color: 'bg-cyan-700' },
  ];

  const backgrounds = [
    { id: 'none', name: 'None', preview: 'bg-theme-base', category: 'None' },
    // Arabian Poetry & Literary Themes
    { id: 'https://images.unsplash.com/photo-1542662565-7e4b66bae529?auto=format&fit=crop&q=80&w=1000', name: 'Arabian Calligraphy', preview: 'https://images.unsplash.com/photo-1542662565-7e4b66bae529?auto=format&fit=crop&q=80&w=100', category: 'Arabian' },
    { id: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=1000', name: 'Islamic Art', preview: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=100', category: 'Arabian' },
    { id: 'https://images.unsplash.com/photo-1518933165971-611dbc9c412d?auto=format&fit=crop&q=80&w=1000', name: 'Desert Sunset', preview: 'https://images.unsplash.com/photo-1518933165971-611dbc9c412d?auto=format&fit=crop&q=80&w=100', category: 'Arabian' },
    { id: 'https://images.unsplash.com/photo-1489493512598-d08130f49bea?auto=format&fit=crop&q=80&w=1000', name: 'Old City Heritage', preview: 'https://images.unsplash.com/photo-1489493512598-d08130f49bea?auto=format&fit=crop&q=80&w=100', category: 'Arabian' },
    { id: 'https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=1000', name: 'Oriental Palace', preview: 'https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=100', category: 'Arabian' },
    { id: 'https://images.unsplash.com/photo-1554521794-032231268481?auto=format&fit=crop&q=80&w=1000', name: 'Vintage Poetry Scroll', preview: 'https://images.unsplash.com/photo-1554521794-032231268481?auto=format&fit=crop&q=80&w=100', category: 'Literature' },
    { id: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=1000', name: 'Classic Ink & Quill', preview: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=100', category: 'Literature' },
    { id: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1000', name: 'Majestic Library', preview: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=100', category: 'Literature' },
    
    // Nature & Landscapes
    { id: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=1000', name: 'Starry Peak', preview: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=80&w=100', category: 'Nature' },
    { id: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=1000', name: 'Sunlit Forest', preview: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=100', category: 'Nature' },
    { id: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=1000', name: 'Calm Waters', preview: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&q=80&w=100', category: 'Nature' },
    { id: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=1000', name: 'Ocean Sunset', preview: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=100', category: 'Nature' },

    // Abstract
    { id: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=1000', name: 'Fluid Abstract', preview: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=100', category: 'Abstract' },
    { id: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=1000', name: 'Dark Marble', preview: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=100', category: 'Abstract' },
    { id: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=1000', name: 'Deep Blue Gradient', preview: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=100', category: 'Abstract' },
  ];

  const categories = ["All", "Arabian", "Literature", "Nature", "Abstract"];
  const filteredBackgrounds = selectedCategory === "All" 
    ? backgrounds 
    : backgrounds.filter(bg => bg.category === selectedCategory || bg.id === 'none');

  const activeBg = backgrounds.find(bg => bg.id === background) || backgrounds[0];

  return (
    <div className="pb-20">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-theme-main mb-2">Settings</h1>
        <p className="text-theme-muted">Manage your application preferences</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Appearance Section */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-theme-sidebar p-6 rounded-2xl shadow-sm border border-gray-100/10"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-theme-primary/10 rounded-lg flex items-center justify-center">
                <Palette className="text-theme-primary" size={20} />
              </div>
              <h2 className="text-xl font-bold text-theme-main">Themes</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleThemeChange(t.id)}
                  className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${
                    theme === t.id ? 'border-theme-primary bg-theme-primary/5' : 'border-transparent bg-gray-50/50 hover:border-gray-200'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full ${t.color}`} />
                  <span className="font-medium text-sm">{t.name}</span>
                  {theme === t.id && <Check size={16} className="text-theme-primary ml-auto" />}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-theme-sidebar p-6 rounded-2xl shadow-sm border border-gray-100/10"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-theme-primary/10 rounded-lg flex items-center justify-center">
                <ImageIcon className="text-theme-primary" size={20} />
              </div>
              <h2 className="text-xl font-bold text-theme-main">Background</h2>
            </div>
            
            <div className="flex flex-col gap-6">
              <div 
                className={`relative h-48 rounded-2xl overflow-hidden border-2 border-theme-base group cursor-pointer`}
                onClick={() => setIsBgSelectorOpen(true)}
              >
                {activeBg.id === 'none' ? (
                  <div className="w-full h-full bg-theme-accent flex items-center justify-center">
                    <Grid size={40} className="text-theme-muted opacity-20" />
                  </div>
                ) : (
                  <img src={activeBg.preview} alt={activeBg.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white font-bold px-4 py-2 bg-theme-primary rounded-full text-sm shadow-lg">Change Background</span>
                </div>
                <div className="absolute bottom-4 left-4 text-white drop-shadow-md">
                   <p className="text-xs opacity-80 uppercase font-bold tracking-wider">Current Selection</p>
                   <p className="text-lg font-bold">{activeBg.name}</p>
                </div>
              </div>
              
              <Button 
                onClick={() => setIsBgSelectorOpen(true)}
                className="w-full flex items-center justify-center gap-2 py-4"
              >
                <Grid size={18} /> Open Gallery
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Background Selector Modal */}
        <AnimatePresence>
          {isBgSelectorOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setIsBgSelectorOpen(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-theme-sidebar w-full max-w-5xl h-[80vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-theme-base"
              >
                {/* Modal Header */}
                <div className="p-6 border-b border-theme-base flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-theme-primary/10 rounded-xl flex items-center justify-center text-theme-primary">
                      <ImageIcon size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-theme-main">Background Gallery</h2>
                      <p className="text-sm text-theme-muted">Choose your favorite environment</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsBgSelectorOpen(false)}
                    className="p-2 hover:bg-theme-accent rounded-full transition-colors text-theme-main"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Categories Bar */}
                <div className="px-6 py-4 flex gap-2 overflow-x-auto no-scrollbar border-b border-theme-base bg-theme-accent/30">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                        selectedCategory === cat 
                          ? 'bg-theme-primary text-white shadow-md scale-105' 
                          : 'bg-theme-sidebar text-theme-muted hover:bg-theme-base'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Image Grid */}
                <div className="flex-1 overflow-y-auto p-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 custom-scrollbar">
                  {filteredBackgrounds.map(bg => (
                    <button
                      key={bg.id}
                      onClick={() => {
                        handleBackgroundChange(bg.id);
                        setIsBgSelectorOpen(false);
                      }}
                      className={`relative aspect-[16/10] rounded-2xl overflow-hidden border-2 transition-all hover:scale-[1.02] ${
                        background === bg.id ? 'border-theme-primary shadow-lg ring-2 ring-theme-primary/20' : 'border-theme-base hover:border-theme-primary/50'
                      }`}
                    >
                      {bg.id === 'none' ? (
                        <div className="w-full h-full bg-theme-accent flex flex-col items-center justify-center gap-2">
                           <X className="text-theme-muted opacity-30" size={32} />
                           <span className="text-xs font-bold text-theme-muted uppercase tracking-widest">None</span>
                        </div>
                      ) : (
                        <>
                          <img src={bg.preview} alt={bg.name} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4 text-left">
                             <p className="text-white text-xs font-bold truncate">{bg.name}</p>
                          </div>
                          {background === bg.id && (
                            <div className="absolute top-2 right-2 w-6 h-6 bg-theme-primary rounded-full flex items-center justify-center text-white shadow-lg">
                              <Check size={14} strokeWidth={4} />
                            </div>
                          )}
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Security Section */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-theme-sidebar p-6 rounded-2xl shadow-sm border border-gray-100/10"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-50/10 rounded-lg flex items-center justify-center">
                <Shield className="text-blue-600" size={20} />
              </div>
              <h2 className="text-xl font-bold text-theme-main">Master Password</h2>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-theme-muted mb-1">Current Master Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200/20 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50/50 text-theme-main"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-theme-muted mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200/20 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50/50 text-theme-main"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-theme-muted mb-1">Confirm New</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200/20 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50/50 text-theme-main"
                  />
                </div>
              </div>

              {message.text && (
                <div className={`p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-red-50/10 text-red-500' : 'bg-green-50/10 text-green-500'}`}>
                  {message.text}
                </div>
              )}

              <Button type="submit" className="w-full bg-theme-primary hover:bg-theme-primary/90 text-white">Update Master Password</Button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
