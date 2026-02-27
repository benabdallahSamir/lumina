import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Book, Library } from "lucide-react";
import { Button } from "../../components/Button";
import { db } from "../../lib/db";
import { v4 as uuidv4 } from "uuid";
import Swal from "sweetalert2";

export const BooksList = () => {
  const [books, setBooks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState("");

  const loadBooks = async () => {
    const data = await db.read();
    if (data) setBooks(data.books || []);
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleCreateBook = async () => {
    if (!newBookTitle.trim()) return;

    const data = await db.read();
    if (data) {
        if (!data.books) data.books = [];
        data.books.push({
            id: uuidv4(),
            title: newBookTitle,
            introduction: "",
            chapters: [],
            createdAt: new Date().toISOString()
        });
        await db.write(data);
        loadBooks();
        setShowModal(false);
        setNewBookTitle("");
    }
  };

  const handleDeleteBook = async (e, id) => {
    e.preventDefault(); // Prevent navigation if clicking delete on the card link
    
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    });

    if (result.isConfirmed) {
      const data = await db.read();
      if (data) {
          data.books = data.books.filter(b => b.id !== id);
          await db.write(data);
          loadBooks();
          Swal.fire("Deleted!", "Your book has been deleted.", "success");
      }
    }
  };

  return (
    <div>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-theme-main mb-2">My Books</h1>
          <p className="text-theme-muted">Write your masterpiece</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus size={20} /> New Book
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map(book => (
          <Link key={book.id} to={`/books/${book.id}`} className="block">
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-theme-sidebar p-6 rounded-2xl shadow-sm border border-theme-base hover:shadow-md transition-all h-full flex flex-col relative group"
              >
                 <div className="w-12 h-12 bg-theme-primary/10 rounded-xl flex items-center justify-center mb-4 text-theme-primary">
                    <Book size={24} />
                 </div>
                 <h3 className="text-xl font-bold text-theme-main mb-2 line-clamp-2">{book.title}</h3>
                 <p className="text-sm text-theme-muted mb-4">{book.chapters?.length || 0} Chapters</p>
                 <div className="mt-auto pt-4 border-t border-theme-base flex justify-between items-center text-xs text-theme-muted">
                    <span>{new Date(book.createdAt).toLocaleDateString()}</span>
                    <button onClick={(e) => handleDeleteBook(e, book.id)} className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-red-500 rounded-full transition-all">
                        <Trash2 size={16} />
                    </button>
                 </div>
              </motion.div>
          </Link>
        ))}

        {books.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400">
                <Library size={48} className="mb-4 opacity-50" />
                <p className="text-lg">No books started yet.</p>
            </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            >
                <motion.div 
                    initial={{ scale: 0.95 }} 
                    animate={{ scale: 1 }} 
                    exit={{ scale: 0.95 }}
                    className="bg-theme-sidebar rounded-2xl w-full max-w-md p-6 shadow-xl border border-theme-base"
                >
                    <h3 className="text-xl font-bold mb-4 text-theme-main">Start a New Book</h3>
                    <input 
                        className="w-full bg-theme-accent/50 border border-theme-base rounded-lg p-3 outline-none focus:border-theme-primary mb-4 text-theme-main"
                        placeholder="Book Title"
                        value={newBookTitle}
                        onChange={e => setNewBookTitle(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
                        <Button onClick={handleCreateBook}>Create Book</Button>
                    </div>
                </motion.div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
