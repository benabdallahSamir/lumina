import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { Button } from "../../components/Button";
import { db } from "../../lib/db";

export const Login = () => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const data = await db.read();
    
    if (data?.settings?.password === password) {
      sessionStorage.setItem("auth", "true");
      navigate("/");
    } else {
      setError("Incorrect password");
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
          <div className="w-12 h-12 bg-theme-primary/10 rounded-full flex items-center justify-center mb-4">
            <Lock className="text-theme-primary" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-theme-main">Welcome Back</h2>
          <p className="text-theme-muted">Enter your password to access your Lumina dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-lg border border-theme-base bg-theme-main text-theme-main focus:ring-2 focus:ring-theme-primary focus:border-theme-primary transition-all outline-none"
              autoFocus
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>

          <Button type="submit" className="w-full py-3 text-lg">
            Unlock
          </Button>
        </form>
      </motion.div>
    </div>
  );
};
