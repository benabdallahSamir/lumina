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
            ? "bg-blue-50 text-blue-600 shadow-sm" 
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
        }`}
      >
        <Icon size={20} className={isActive ? "text-blue-600" : "text-gray-400"} />
        <span className="font-medium">{label}</span>
        {isActive && (
          <motion.div
            layoutId="active-pill"
            className="absolute left-0 w-1 h-8 bg-blue-600 rounded-r-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </div>
    </Link>
  );
};

export const Sidebar = () => {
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
    <aside className="w-64 h-screen bg-white border-r border-gray-100 p-6 flex flex-col justify-between fixed left-0 top-0">
      <div>
        <div className="flex items-center space-x-2 px-2 mb-10">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">Lumina</h1>
        </div>

        <nav className="space-y-2">
          <NavItem to="/" icon={Home} label="Dashboard" />
          <NavItem to="/diaries" icon={BookOpen} label="Diaries" />
          <NavItem to="/poems" icon={PenTool} label="Poems" />
          <NavItem to="/books" icon={Library} label="My Books" />
          <NavItem to="/goals" icon={Target} label="Goals" />
          <NavItem to="/university" icon={BookOpen} label="University" />
          <NavItem to="/prayers" icon={Moon} label="Prayers" />
          <NavItem to="/apps" icon={LayoutGrid} label="My Apps" />
          <NavItem to="/settings" icon={Settings} label="Settings" />
        </nav>
      </div>

      <div className="pt-6 border-t border-gray-100">
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-2 text-gray-500 hover:text-red-600 w-full rounded-lg hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};
