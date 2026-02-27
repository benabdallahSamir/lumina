import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { db } from "../lib/db";

export const MainLayout = () => {
  const [settings, setSettings] = useState({ theme: 'default', background: 'none' });

  useEffect(() => {
    const loadSettings = async () => {
      const data = await db.read();
      if (data?.settings) {
        setSettings(data.settings);
      }
    };
    loadSettings();
    
    // Listen for storage changes or add a custom event if needed for instant updates
    window.addEventListener('settings-updated', loadSettings);
    return () => window.removeEventListener('settings-updated', loadSettings);
  }, []);

  return (
    <div 
      className="flex min-h-screen font-sans transition-colors duration-300 bg-theme-main text-theme-main"
      data-theme={settings.theme}
      style={{
        backgroundImage: settings.background && settings.background !== 'none' ? `url(${settings.background})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Overlay if background is set to make content readable */}
      {settings.background && settings.background !== 'none' && (
        <div className="fixed inset-0 bg-theme-sidebar/10 pointer-events-none" />
      )}
      
      <Sidebar theme={settings.theme} hasBackground={settings.background && settings.background !== 'none'} />
      <main className="flex-1 ml-64 p-8 overflow-y-auto relative z-10">
        <Outlet />
      </main>
    </div>
  );
};
