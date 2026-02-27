export const db = {
  read: async () => {
    try {
      if (window.electronAPI) {
        return await window.electronAPI.readDB();
      }
      console.warn("Electron API not available"); 
      return null;
    } catch (error) {
      console.error("Failed to read DB", error);
      return null;
    }
  },
  write: async (data) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.writeDB(data);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to write DB", error);
      return false;
    }
  }
};
