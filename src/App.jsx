import { useState, useEffect } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./layouts/MainLayout";
import { Login } from "./pages/Auth/Login";
import { SetPassword } from "./pages/Auth/SetPassword";
import { Home } from "./pages/Home";
import { DiariesList } from "./pages/Diaries/DiariesList";
import { PoemsList } from "./pages/Poems/PoemsList";
import { BooksList } from "./pages/Books/BooksList";
import { BookDetail } from "./pages/Books/BookDetail";
import { YearProgressList } from "./pages/YearProgress/YearProgressList";
import { YearDetail } from "./pages/YearProgress/YearDetail";
import { MonthDetail } from "./pages/YearProgress/MonthDetail";
import { ModulesList } from "./pages/University/ModulesList";
import { ModuleDetail } from "./pages/University/ModuleDetail";
import { PrayersList } from "./pages/Prayers/PrayersList";
import { AppsOverview } from "./pages/Apps/AppsOverview";
import { Settings } from "./pages/Settings";
import { db } from "./lib/db";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPassword, setHasPassword] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const data = await db.read();
      if (data?.settings?.password) {
        setHasPassword(true);
        const session = sessionStorage.getItem("auth");
        setIsAuthenticated(session === "true");
      } else {
        setHasPassword(false);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  if (isLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  if (!hasPassword) return <Navigate to="/set-password" />;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return children;
};

function App() {
  return (
    <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/set-password" element={<SetPassword />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Home />} />
            <Route path="diaries" element={<DiariesList />} />
            <Route path="poems" element={<PoemsList />} />
            <Route path="books" element={<BooksList />} />
            <Route path="books/:id" element={<BookDetail />} />
            <Route path="year-progress" element={<YearProgressList />} />
            <Route path="year-progress/:year" element={<YearDetail />} />
            <Route path="year-progress/:year/:monthId" element={<MonthDetail />} />
            <Route path="university" element={<ModulesList />} />
            <Route path="university/:id" element={<ModuleDetail />} />
            <Route path="prayers" element={<PrayersList />} />
            <Route path="apps" element={<AppsOverview />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
    </HashRouter>
  );
}

export default App;
