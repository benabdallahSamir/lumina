import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, Plus, Trash2, Tag, LayoutGrid, FileText, Edit2, X, Filter } from "lucide-react";
import { db } from "../../lib/db";
import { Button } from "../../components/Button";
import Swal from "sweetalert2";

export const MonthDetail = () => {
  const { year, monthId } = useParams();
  const [month, setMonth] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    subCategory: ""
  });

  useEffect(() => {
    loadData();
  }, [year, monthId]);

  const loadData = async () => {
    const data = await db.read();
    const currentMonth = data?.yearProgress?.years[year]?.months.find(m => m.id === parseInt(monthId));
    if (currentMonth) {
      setMonth(currentMonth);
      setTasks(currentMonth.tasks || []);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!formData.title) return;

    const data = await db.read();
    const yearData = data.yearProgress.years[year];
    const monthIndex = yearData.months.findIndex(m => m.id === parseInt(monthId));
    
    if (monthIndex > -1) {
      if (editingTask) {
        // Update existing task
        const taskIndex = yearData.months[monthIndex].tasks.findIndex(t => t.id === editingTask.id);
        if (taskIndex > -1) {
          yearData.months[monthIndex].tasks[taskIndex] = {
            ...editingTask,
            ...formData,
            updatedAt: new Date().toISOString()
          };
        }
      } else {
        // Add new task
        const newTask = {
          id: Date.now(),
          ...formData,
          createdAt: new Date().toISOString()
        };
        yearData.months[monthIndex].tasks.push(newTask);
      }

      await db.write(data);
      handleCancelForm();
      loadData();
      Swal.fire({
          icon: 'success',
          title: editingTask ? 'Task updated!' : 'Task added!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000
      });
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      category: task.category || "",
      subCategory: task.subCategory || ""
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setFormData({ title: "", description: "", category: "", subCategory: "" });
    setEditingTask(null);
    setShowForm(false);
  };

  const handleDeleteTask = async (taskId) => {
    const result = await Swal.fire({
      title: "Delete task?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete"
    });

    if (result.isConfirmed) {
      const data = await db.read();
      const yearData = data.yearProgress.years[year];
      const monthIndex = yearData.months.findIndex(m => m.id === parseInt(monthId));
      
      if (monthIndex > -1) {
        yearData.months[monthIndex].tasks = yearData.months[monthIndex].tasks.filter(t => t.id !== taskId);
        await db.write(data);
        loadData();
      }
    }
  };

  // Filtering Logic
  const categories = ["All", ...new Set(tasks.map(t => t.category).filter(Boolean))];
  const subCategories = ["All", ...new Set(tasks.map(t => t.subCategory).filter(Boolean))];

  const filteredTasks = tasks.filter(task => {
    const categoryMatch = selectedCategory === "All" || task.category === selectedCategory;
    const subCategoryMatch = selectedSubCategory === "All" || task.subCategory === selectedSubCategory;
    return categoryMatch && subCategoryMatch;
  });

  if (!month) return <div className="p-8">Loading...</div>;

  return (
    <div className="pb-20">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link to={`/year-progress/${year}`} className="text-theme-primary flex items-center gap-1 text-sm font-medium mb-4 hover:underline">
            <ChevronLeft size={16} /> Back to {year}
          </Link>
          <h1 className="text-3xl font-bold text-theme-main mb-2">{month.name} {year}</h1>
          <p className="text-theme-muted">Manage your tasks and progress for this month</p>
        </div>
        
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="bg-theme-primary text-white">
            <Plus size={20} className="mr-2" /> Add Monthly Task
          </Button>
        )}
      </header>

      {/* Filters Section */}
      {!showForm && tasks.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-theme-sidebar/50 rounded-2xl border border-theme-base space-y-4"
        >
          <div className="flex items-center gap-2 text-theme-primary mb-2">
            <Filter size={18} />
            <span className="font-bold text-sm uppercase tracking-wider">Filters</span>
          </div>
          
          <div className="space-y-4">
            {/* Category Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-theme-muted min-w-[80px]">Category:</span>
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                      selectedCategory === cat 
                        ? "bg-theme-primary text-white shadow-md" 
                        : "bg-theme-primary/10 text-theme-primary hover:bg-theme-primary/20"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* SubCategory Filter */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-theme-muted min-w-[80px]">Sub Category:</span>
              <div className="flex flex-wrap gap-2">
                {subCategories.map(sub => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubCategory(sub)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                      selectedSubCategory === sub 
                        ? "bg-purple-500 text-white shadow-md" 
                        : "bg-purple-500/10 text-purple-600 hover:bg-purple-500/20"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {showForm ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-10 overflow-hidden"
          >
            <form onSubmit={handleAddTask} className="bg-theme-sidebar p-8 rounded-3xl border border-theme-primary/20 shadow-lg space-y-6">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-xl font-bold text-theme-main flex items-center gap-2">
                  {editingTask ? <Edit2 size={20} className="text-theme-primary" /> : <Plus size={20} className="text-theme-primary" />}
                  {editingTask ? "Edit Task" : "Add New Task"}
                </h2>
                <button type="button" onClick={handleCancelForm} className="text-theme-muted hover:text-theme-main transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-theme-main flex items-center gap-2">
                    <FileText size={16} className="text-theme-primary" /> Title
                  </label>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-theme-base bg-theme-accent/30 text-theme-main outline-none focus:ring-2 focus:ring-theme-primary/30"
                    placeholder="What did you achieve or plan?"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-theme-main flex items-center gap-2">
                      <Tag size={16} className="text-theme-primary" /> Category
                    </label>
                    <input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-theme-base bg-theme-accent/30 text-theme-main outline-none focus:ring-2 focus:ring-theme-primary/30"
                      placeholder="e.g. Work"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-theme-main flex items-center gap-2">
                      <LayoutGrid size={16} className="text-theme-primary" /> Sub Category
                    </label>
                    <input
                      value={formData.subCategory}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-theme-base bg-theme-accent/30 text-theme-main outline-none focus:ring-2 focus:ring-theme-primary/30"
                      placeholder="e.g. Frontend"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-theme-main">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-theme-base bg-theme-accent/30 text-theme-main outline-none focus:ring-2 focus:ring-theme-primary/30 h-32 resize-none"
                  placeholder="Tell more about this task..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" onClick={handleCancelForm} className="bg-theme-accent text-theme-muted border-none">Cancel</Button>
                <Button type="submit" className="bg-theme-primary text-white px-8">
                  {editingTask ? "Update Task" : "Save Task"}
                </Button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-theme-sidebar p-6 rounded-2xl border border-theme-base shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {task.category && (
                          <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded-full">
                            {task.category}
                          </span>
                        )}
                        {task.subCategory && (
                          <span className="text-[10px] font-bold uppercase tracking-widest bg-purple-500/10 text-purple-600 px-2 py-0.5 rounded-full">
                            {task.subCategory}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-theme-main mb-2">{task.title}</h3>
                      <p className="text-theme-muted leading-relaxed whitespace-pre-wrap">{task.description}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button 
                        onClick={() => handleEditTask(task)}
                        className="text-gray-300 hover:text-theme-primary p-2 h-fit opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Edit task"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteTask(task.id)}
                        className="text-gray-300 hover:text-red-500 p-2 h-fit opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete task"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center bg-theme-sidebar rounded-3xl border-2 border-dashed border-theme-base">
                <div className="w-16 h-16 bg-theme-accent/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus size={32} className="text-gray-300" />
                </div>
                <p className="text-theme-muted text-lg font-medium">
                  {tasks.length > 0 ? "No tasks match your filters" : "No tasks recorded for this month"}
                </p>
                <p className="text-theme-muted/60 text-sm mt-1">
                  {tasks.length > 0 ? "Try selecting different categories" : "Click the button above to add your first accomplishment"}
                </p>
                {tasks.length > 0 && (
                  <Button 
                    onClick={() => { setSelectedCategory("All"); setSelectedSubCategory("All"); }}
                    className="mt-4 bg-theme-primary/10 text-theme-primary border-none"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
