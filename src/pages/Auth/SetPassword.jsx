import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Button } from "../../components/Button";
import { db } from "../../lib/db";

export const SetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSetPassword = async (e) => {
    e.preventDefault();
    if (password.length < 4) {
      setError("Password must be at least 4 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    const data = await db.read();
    if (data) {
      data.settings.password = password;
      await db.write(data);
      sessionStorage.setItem("auth", "true");
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-theme-main flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-theme-sidebar p-8 rounded-2xl shadow-xl w-full max-w-md border border-theme-base"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="text-green-500" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-theme-main space-y-4">Setup Security</h2>
          <p className="text-theme-muted">Create a password to protect your Lumina data</p>
        </div>

        <form onSubmit={handleSetPassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-theme-main mb-1">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-theme-base bg-theme-main text-theme-main focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-theme-main mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-theme-base bg-theme-main text-theme-main focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full py-3 text-lg bg-green-600 hover:bg-green-700 focus:ring-green-500">
            Set Password
          </Button>
        </form>
      </motion.div>
    </div>
  );
};
