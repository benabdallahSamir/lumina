import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, PenTool, Library, Target, Moon, LayoutGrid, Settings, Home as HomeIcon } from "lucide-react";

const NavCard = ({ to, icon: Icon, label, description, color }) => (
  <Link to={to} className="group">
    <motion.div 
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="bg-theme-sidebar p-8 rounded-3xl shadow-sm border border-theme-base h-full flex flex-col items-center text-center transition-all duration-300 group-hover:shadow-xl group-hover:border-theme-primary/30"
    >
      <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:rotate-6 ${color} shadow-lg shadow-black/5`}>
        <Icon size={40} className="text-white" />
      </div>
      <h3 className="text-2xl font-bold text-theme-main mb-2">{label}</h3>
      <p className="text-theme-muted text-sm leading-relaxed">{description}</p>
    </motion.div>
  </Link>
);

export const Home = () => {
  const sections = [
    { to: "/diaries", icon: BookOpen, label: "Diaries", description: "Document your daily thoughts and experiences.", color: "bg-blue-500" },
    { to: "/poems", icon: PenTool, label: "Poems", description: "Express your creativity through poetry.", color: "bg-purple-500" },
    { to: "/books", icon: Library, label: "My Books", description: "Manage and organize your reading collection.", color: "bg-emerald-500" },
    { to: "/year-progress", icon: Target, label: "Year Progress", description: "Track your journey and monthly accomplishments.", color: "bg-orange-500" },
    { to: "/university", icon: BookOpen, label: "University", description: "Keep track of your academic modules and notes.", color: "bg-indigo-500" },
    { to: "/prayers", icon: Moon, label: "Prayers", description: "Maintain your spiritual routine.", color: "bg-amber-500" },
    { to: "/apps", icon: LayoutGrid, label: "My Apps", description: "Explore and manage your utility applications.", color: "bg-cyan-600" },
    { to: "/settings", icon: Settings, label: "Settings", description: "Customize your environment and security.", color: "bg-slate-600" },
  ];

  return (
    <div className="max-w-7xl mx-auto py-10">
      <header className="text-center mb-16">
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           className="inline-flex items-center justify-center w-20 h-20 bg-theme-primary/10 rounded-3xl mb-6 shadow-inner"
        >
          <img src="/logo.png" alt="Lumina" className="w-12 h-12 object-contain" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-5xl font-extrabold text-theme-main mb-4 tracking-tight"
        >
          Welcome to Lumina
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xl text-theme-muted max-w-2xl mx-auto"
        >
          Your personal space for growth, creativity, and organization.
        </motion.p>
      </header>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
      >
        {sections.map((section, index) => (
          <NavCard key={section.to} {...section} />
        ))}
      </motion.div>
    </div>
  );
};
