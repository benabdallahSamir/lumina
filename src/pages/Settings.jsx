import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Lock } from "lucide-react";
import { Button } from "../components/Button";
import { db } from "../lib/db";
import Swal from "sweetalert2";

export const Settings = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sectionPasswords, setSectionPasswords] = useState({
    diaries: "",
    poems: "",
    books: "",
    goals: "",
    university: "",
    prayers: "",
    apps: ""
  });
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const loadSettings = async () => {
      const data = await db.read();
      if (data?.settings?.sectionPasswords) {
        setSectionPasswords({
          diaries: data.settings.sectionPasswords.diaries || "",
          poems: data.settings.sectionPasswords.poems || "",
          books: data.settings.sectionPasswords.books || "",
          goals: data.settings.sectionPasswords.goals || "",
          university: data.settings.sectionPasswords.university || "",
          prayers: data.settings.sectionPasswords.prayers || "",
          apps: data.settings.sectionPasswords.apps || ""
        });
      }
    };
    loadSettings();
  }, []);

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

  const handleUpdateSectionPassword = async (section) => {
    const data = await db.read();
    if (!data) return;

    if (!data.settings.sectionPasswords) {
      data.settings.sectionPasswords = {};
    }

    data.settings.sectionPasswords[section] = sectionPasswords[section];
    const success = await db.write(data);

    if (success) {
      Swal.fire({
        icon: "success",
        title: "Updated",
        text: `${section.charAt(0).toUpperCase() + section.slice(1)} password updated.`,
        timer: 1500,
        showConfirmButton: false
      });
    }
  };

  return (
    <div className="pb-20">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-500">Manage your application preferences</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Main Password */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Shield className="text-blue-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Master Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Master Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Master Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none bg-gray-50"
              />
            </div>

            {message.text && (
              <div className={`p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                {message.text}
              </div>
            )}

            <div className="pt-2">
              <Button type="submit" className="w-full">Update Master Password</Button>
            </div>
          </form>
        </motion.div>

        {/* Section Passwords */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center">
              <Lock className="text-purple-600" size={20} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Section Passwords</h2>
          </div>

          <div className="space-y-6">
            <p className="text-sm text-gray-500 mb-4">Set unique passwords for each section. Leave empty to disable password for that section.</p>
            
            {["diaries", "poems", "books", "goals", "university", "prayers", "apps"].map((section) => (
              <div key={section} className="flex flex-col gap-2 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <label className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                  {section === "university" ? "University (Edit Mode)" : section}
                </label>
                <div className="flex gap-2">
                   <input
                    type="password"
                    placeholder={`Set ${section} password...`}
                    value={sectionPasswords[section]}
                    onChange={(e) => setSectionPasswords({...sectionPasswords, [section]: e.target.value})}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none bg-white"
                  />
                  <Button onClick={() => handleUpdateSectionPassword(section)} variant="outline" className="shrink-0">
                    Save
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
