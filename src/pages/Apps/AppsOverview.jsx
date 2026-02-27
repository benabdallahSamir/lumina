import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, Search, Edit2, Trash2, 
  ChevronDown, ChevronRight, Package, 
  Users, ShoppingBag, HardDrive, 
  DollarSign, Briefcase, PlusCircle, X
} from "lucide-react";
import { db } from "../../lib/db";
import Swal from "sweetalert2";

export const AppsOverview = () => {
  const [activeTab, setActiveTab] = useState("projects");
  const [appsData, setAppsData] = useState({ projects: [], clients: [], sales: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await db.read();
    if (data?.apps) {
      setAppsData(data.apps);
    } else {
      // Initialize if empty
      const initial = { projects: [], clients: [], sales: [] };
      setAppsData(initial);
      if (data) {
        data.apps = initial;
        await db.write(data);
      }
    }
    setLoading(false);
  };

  const saveData = async (newData) => {
    const data = await db.read();
    data.apps = newData;
    await db.write(data);
    setAppsData(newData);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto pb-20">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Apps & Projects</h1>
        <p className="text-gray-500">Manage your software inventory, clients, and sales records.</p>
      </header>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-2xl mb-8 w-fit">
        {[
          { id: "projects", label: "Projects", icon: Briefcase },
          { id: "clients", label: "Clients", icon: Users },
          { id: "sales", label: "Sales", icon: ShoppingBag }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl transition-all ${
              activeTab === tab.id 
                ? "bg-white text-blue-600 shadow-sm font-semibold" 
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "projects" && (
            <ProjectsTab data={appsData} onUpdate={saveData} />
          )}
          {activeTab === "clients" && (
            <ClientsTab data={appsData} onUpdate={saveData} />
          )}
          {activeTab === "sales" && (
            <SalesTab data={appsData} onUpdate={saveData} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const ProjectsTab = ({ data, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", type: "", versions: [] });

  const addProject = () => {
    if (!newProject.name) return;
    const newData = {
      ...data,
      projects: [...data.projects, { ...newProject, id: Date.now() }]
    };
    onUpdate(newData);
    setNewProject({ name: "", type: "", versions: [] });
    setIsAdding(false);
  };

  const deleteProject = (id) => {
    Swal.fire({
      title: "Delete Project?",
      text: "This will also remove all its versions.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete"
    }).then((result) => {
      if (result.isConfirmed) {
        onUpdate({
          ...data,
          projects: data.projects.filter(p => p.id !== id)
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Software Portfolio</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span>New Project</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="e.g. Lumina Pro"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <input
                type="text"
                value={newProject.type}
                onChange={(e) => setNewProject({ ...newProject, type: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="e.g. Web App, Desktop, Mobile"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-50 rounded-xl">Cancel</button>
            <button onClick={addProject} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold">Create Project</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {data.projects.map(project => (
          <ProjectCard key={project.id} project={project} onDelete={() => deleteProject(project.id)} onUpdate={(updated) => {
            const newProjects = data.projects.map(p => p.id === updated.id ? updated : p);
            onUpdate({ ...data, projects: newProjects });
          }} />
        ))}
      </div>
    </div>
  );
};

const ProjectCard = ({ project, onDelete, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);
  const [isAddingVersion, setIsAddingVersion] = useState(false);
  const [newVersion, setNewVersion] = useState({ name: "", description: "", price: "" });

  const addVersion = () => {
    if (!newVersion.name) return;
    const updatedProject = {
      ...project,
      versions: [...(project.versions || []), { ...newVersion, id: Date.now() }]
    };
    onUpdate(updatedProject);
    setNewVersion({ name: "", description: "", price: "" });
    setIsAddingVersion(false);
  };

  const deleteVersion = (vId) => {
    onUpdate({
      ...project,
      versions: project.versions.filter(v => v.id !== vId)
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Package size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
            <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full uppercase tracking-wider">{project.type}</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={() => setExpanded(!expanded)} className="p-2 hover:bg-gray-50 rounded-xl transition-colors">
            {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          </button>
          <button onClick={onDelete} className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-colors">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-6 pb-6 pt-2 border-t border-gray-50 bg-gray-50/30">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Versions</h4>
            <button
              onClick={() => setIsAddingVersion(true)}
              className="flex items-center space-x-1 text-sm text-blue-600 font-semibold hover:underline"
            >
              <PlusCircle size={16} />
              <span>Add Version</span>
            </button>
          </div>

          {isAddingVersion && (
            <div className="bg-white p-4 rounded-xl border border-blue-50 shadow-sm mb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="v1.0.0"
                  className="px-3 py-2 rounded-lg border outline-none text-sm"
                  value={newVersion.name}
                  onChange={(e) => setNewVersion({ ...newVersion, name: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Price (e.g. 50$)"
                  className="px-3 py-2 rounded-lg border outline-none text-sm"
                  value={newVersion.price}
                  onChange={(e) => setNewVersion({ ...newVersion, price: e.target.value })}
                />
              </div>
              <textarea
                placeholder="Description..."
                className="w-full px-3 py-2 rounded-lg border outline-none text-sm"
                value={newVersion.description}
                onChange={(e) => setNewVersion({ ...newVersion, description: e.target.value })}
              />
              <div className="flex justify-end space-x-2">
                <button onClick={() => setIsAddingVersion(false)} className="text-xs text-gray-500">Cancel</button>
                <button onClick={addVersion} className="bg-blue-600 text-white rounded-lg px-3 py-1 text-xs font-bold">Add</button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {project.versions?.map(version => (
              <div key={version.id} className="bg-white p-4 rounded-xl border border-gray-100 flex items-center justify-between group">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-800">{version.name}</span>
                    <span className="text-green-600 font-bold text-sm bg-green-50 px-2 rounded-lg">{version.price}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{version.description}</p>
                </div>
                <button onClick={() => deleteVersion(version.id)} className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {(!project.versions || project.versions.length === 0) && (
              <p className="text-center py-4 text-gray-400 text-sm italic">No versions added yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ClientsTab = ({ data, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newClient, setNewClient] = useState({ name: "", phone: "" });

  const addClient = () => {
    if (!newClient.name) return;
    onUpdate({
      ...data,
      clients: [...data.clients, { ...newClient, id: Date.now() }]
    });
    setNewClient({ name: "", phone: "" });
    setIsAdding(false);
  };

  const deleteClient = (id) => {
    Swal.fire({
      title: "Delete Client?",
      text: "You will lose history for this client.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete"
    }).then((result) => {
      if (result.isConfirmed) {
        onUpdate({
          ...data,
          clients: data.clients.filter(c => c.id !== id)
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Client Directory</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span>New Client</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500/20"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={newClient.phone}
                onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500/20"
                placeholder="+1 234 567 890"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-50 rounded-xl">Cancel</button>
            <button onClick={addClient} className="px-6 py-2 bg-purple-600 text-white rounded-xl font-semibold">Add Client</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Client</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Phone</th>
              <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.clients.map(client => (
              <tr key={client.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center font-bold text-xs">
                      {client.name.charAt(0)}
                    </div>
                    <span className="font-semibold text-gray-800">{client.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600 text-sm font-medium">{client.phone}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => deleteClient(client.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {data.clients.length === 0 && (
              <tr>
                <td colSpan="3" className="px-6 py-10 text-center text-gray-400 italic">No clients found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SalesTab = ({ data, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newSale, setNewSale] = useState({ clientId: "", projectId: "", versionId: "", price: "", date: new Date().toISOString().split('T')[0], payments: [] });

  const selectedProject = data.projects.find(p => p.id === Number(newSale.projectId));
  const availableVersions = selectedProject?.versions || [];

  const handleProjectChange = (projectId) => {
    setNewSale({ ...newSale, projectId, versionId: "", price: "" });
  };

  const handleVersionChange = (versionId) => {
    const version = availableVersions.find(v => v.id === Number(versionId));
    setNewSale({ ...newSale, versionId, price: version?.price || "", payments: [] });
  };

  const addSale = () => {
    if (!newSale.clientId || !newSale.projectId || !newSale.versionId) return;
    onUpdate({
      ...data,
      sales: [...data.sales, { ...newSale, id: Date.now(), payments: [] }]
    });
    setNewSale({ clientId: "", projectId: "", versionId: "", price: "", date: new Date().toISOString().split('T')[0], payments: [] });
    setIsAdding(false);
  };

  const deleteSale = (id) => {
    Swal.fire({
      title: "Delete Sale Record?",
      text: "This will permanently remove the sale and all payment history.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete"
    }).then((result) => {
      if (result.isConfirmed) {
        onUpdate({
          ...data,
          sales: data.sales.filter(s => s.id !== id)
        });
      }
    });
  };

  const addPayment = (saleId, payment) => {
    const newSales = data.sales.map(s => {
      if (s.id === saleId) {
        return {
          ...s,
          payments: [...(s.payments || []), { ...payment, id: Date.now() }]
        };
      }
      return s;
    });
    onUpdate({ ...data, sales: newSales });
  };

  const deletePayment = (saleId, paymentId) => {
    const newSales = data.sales.map(s => {
      if (s.id === saleId) {
        return {
          ...s,
          payments: s.payments.filter(p => p.id !== paymentId)
        };
      }
      return s;
    });
    onUpdate({ ...data, sales: newSales });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">Sales & Versements</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span>Record Sale</span>
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-green-100 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
              <select
                value={newSale.clientId}
                onChange={(e) => setNewSale({ ...newSale, clientId: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option value="">Select Client</option>
                {data.clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
              <select
                value={newSale.projectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option value="">Select Project</option>
                {data.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Version</label>
              <select
                value={newSale.versionId}
                onChange={(e) => handleVersionChange(e.target.value)}
                disabled={!newSale.projectId}
                className="w-full px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-green-500/20 disabled:bg-gray-50"
              >
                <option value="">Select Version</option>
                {availableVersions.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Final Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={newSale.price}
                  onChange={(e) => setNewSale({ ...newSale, price: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-green-500/20"
                  placeholder="Final price"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-3">
            <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-50 rounded-xl">Cancel</button>
            <button onClick={addSale} className="px-6 py-2 bg-green-600 text-white rounded-xl font-semibold">Record Sale</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {data.sales.map(sale => (
          <SaleCard 
            key={sale.id} 
            sale={sale} 
            data={data} 
            onDelete={() => deleteSale(sale.id)} 
            onAddPayment={(payment) => addPayment(sale.id, payment)}
            onDeletePayment={(paymentId) => deletePayment(sale.id, paymentId)}
          />
        ))}
        {data.sales.length === 0 && (
          <div className="col-span-full py-12 bg-white rounded-3xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400">
            <ShoppingBag size={48} className="mb-4 opacity-20" />
            <p className="italic">No sales entries yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const SaleCard = ({ sale, data, onDelete, onAddPayment, onDeletePayment }) => {
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [newPayment, setNewPayment] = useState({ amount: "", date: new Date().toISOString().split('T')[0] });

  const client = data.clients.find(c => c.id === Number(sale.clientId));
  const project = data.projects.find(p => p.id === Number(sale.projectId));
  const version = project?.versions?.find(v => v.id === Number(sale.versionId));

  // Fix price parsing (remove non-numeric chars for calculation)
  const totalPrice = parseFloat(sale.price.replace(/[^\d.]/g, '')) || 0;
  const totalPaid = (sale.payments || []).reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const balance = totalPrice - totalPaid;

  const handleAddPayment = () => {
    if (!newPayment.amount) return;
    onAddPayment(newPayment);
    setNewPayment({ amount: "", date: new Date().toISOString().split('T')[0] });
    setIsAddingPayment(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 md:flex items-start justify-between gap-6">
        <div className="flex-1 space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <ShoppingBag size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Client</p>
              <h4 className="text-lg font-bold text-gray-900">{client?.name || "Unknown"}</h4>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-2xl">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Project</p>
              <p className="font-bold text-gray-800 text-sm truncate">{project?.name}</p>
              <p className="text-xs text-blue-600 font-bold">{version?.name}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Final Price</p>
              <p className="font-bold text-gray-900 text-sm">{sale.price}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-[#059669]">Paid</p>
              <p className="font-bold text-[#059669] text-sm">${totalPaid}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Balance</p>
              <p className={`font-bold text-sm ${balance > 0 ? "text-red-500" : "text-green-600"}`}>
                ${balance.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 md:mt-0 flex md:flex-col gap-2">
          <button 
            onClick={() => setIsAddingPayment(true)}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm font-bold"
          >
            <Plus size={16} />
            <span>Versement</span>
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors text-sm font-bold"
          >
            History
          </button>
          <button onClick={onDelete} className="p-2 text-gray-400 hover:text-red-500 transition-colors flex justify-center">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isAddingPayment && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-50 px-6 py-4 bg-blue-50/30"
          >
            <div className="flex items-end gap-3 max-w-lg">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Payment Amount ($)</label>
                <input 
                  type="number"
                  value={newPayment.amount}
                  onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-xl border border-blue-100 outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
                />
              </div>
              <div className="w-32">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Date</label>
                <input 
                  type="date"
                  value={newPayment.date}
                  onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })}
                  className="w-full px-2 py-2 rounded-xl border border-blue-100 outline-none text-xs bg-white"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddPayment} className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm">Save</button>
                <button onClick={() => setIsAddingPayment(false)} className="p-2 text-gray-400"><X size={20} /></button>
              </div>
            </div>
          </motion.div>
        )}

        {showHistory && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-50 px-6 py-4"
          >
            <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Versement History</h5>
            <div className="space-y-2">
              {(sale.payments || []).map(p => (
                <div key={p.id} className="flex items-center justify-between text-sm py-2 px-3 bg-gray-50 rounded-lg group">
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-gray-800">${p.amount}</span>
                    <span className="text-gray-400 text-xs">{p.date}</span>
                  </div>
                  <button onClick={() => onDeletePayment(p.id)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {(!sale.payments || sale.payments.length === 0) && (
                <p className="text-sm text-gray-400 italic">No payments recorded yet.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
