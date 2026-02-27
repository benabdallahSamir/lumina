import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, BookOpen, PenTool, Target, Settings, LogOut, Library, Sparkles, Moon, LayoutGrid } from "lucide-react";
import { motion } from "framer-motion";
import Swal from 'sweetalert2';

const NavItem = ({ to, icon: Icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <Link to={to} className="w-full">
      <div 
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
          isActive 
            ? "bg-theme-primary/10 text-theme-primary shadow-sm" 
            : "text-theme-muted hover:bg-theme-primary/5 hover:text-theme-main"
        }`}
      >
        <Icon size={20} className={isActive ? "text-theme-primary" : "text-theme-muted"} />
        <span className="font-medium">{label}</span>
        {isActive && (
          <motion.div
            layoutId="active-pill"
            className="absolute left-0 w-1 h-8 bg-theme-primary rounded-r-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </div>
    </Link>
  );
};

export const Sidebar = ({ hasBackground }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You will be logged out of your session.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, logout!'
    }).then((result) => {
      if (result.isConfirmed) {
        sessionStorage.removeItem("auth");
        navigate("/login");
      }
    });
  };

  return (
    <aside className={`w-64 h-screen border-r border-theme-base p-6 flex flex-col justify-between fixed left-0 top-0 z-20 transition-all duration-300 ${
      hasBackground ? 'bg-theme-sidebar/20' : 'bg-theme-sidebar'
    }`}>
      <div>
        <div className="flex items-center space-x-2 px-2 mb-10">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
            <img src="/logo.png" alt="Lumina Logo" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-bold text-theme-main">Lumina</h1>
        </div>

        <nav className="space-y-2">
          <NavItem to="/" icon={Home} label="Home" />
          <NavItem to="/diaries" icon={BookOpen} label="Diaries" />
          <NavItem to="/poems" icon={PenTool} label="Poems" />
          <NavItem to="/books" icon={Library} label="My Books" />
          <NavItem to="/year-progress" icon={Target} label="Year Progress" />
          <NavItem to="/university" icon={BookOpen} label="University" />
          <NavItem to="/prayers" icon={Moon} label="Prayers" />
          <NavItem to="/apps" icon={LayoutGrid} label="My Apps" />
          <NavItem to="/settings" icon={Settings} label="Settings" />
        </nav>
      </div>

      <div className="pt-6 border-t border-theme-base">
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-2 text-theme-muted hover:text-red-600 w-full rounded-lg hover:bg-red-50/10 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};
