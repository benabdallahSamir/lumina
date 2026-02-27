import { useState, useEffect } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./layouts/MainLayout";
import { Login } from "./pages/Auth/Login";
import { SetPassword } from "./pages/Auth/SetPassword";
import { Dashboard } from "./pages/Dashboard";
import { DiariesList } from "./pages/Diaries/DiariesList";
import { PoemsList } from "./pages/Poems/PoemsList";
import { BooksList } from "./pages/Books/BooksList";
import { BookDetail } from "./pages/Books/BookDetail";
import { GoalsDashboard } from "./pages/Goals/GoalsDashboard";
import { ModulesList } from "./pages/University/ModulesList";
import { ModuleDetail } from "./pages/University/ModuleDetail";
import { PrayersList } from "./pages/Prayers/PrayersList";
import { AppsOverview } from "./pages/Apps/AppsOverview";
import { Settings } from "./pages/Settings";
import { db } from "./lib/db";
import { SectionGate } from "./components/SectionGate";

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
            <Route index element={<Dashboard />} />
            <Route path="diaries" element={
              <SectionGate sectionKey="diaries">
                <DiariesList />
              </SectionGate>
            } />
            <Route path="poems" element={
              <SectionGate sectionKey="poems">
                <PoemsList />
              </SectionGate>
            } />
            <Route path="books" element={
              <SectionGate sectionKey="books">
                <BooksList />
              </SectionGate>
            } />
            <Route path="books/:id" element={
              <SectionGate sectionKey="books">
                <BookDetail />
              </SectionGate>
            } />
            <Route path="goals" element={
              <SectionGate sectionKey="goals">
                <GoalsDashboard />
              </SectionGate>
            } />
            <Route path="university" element={
              <SectionGate sectionKey="university" isUniversity={true}>
                <ModulesList />
              </SectionGate>
            } />
            <Route path="university/:id" element={
              <SectionGate sectionKey="university" isUniversity={true}>
                <ModuleDetail />
              </SectionGate>
            } />
            <Route path="prayers" element={
              <SectionGate sectionKey="prayers">
                <PrayersList />
              </SectionGate>
            } />
            <Route path="apps" element={
              <SectionGate sectionKey="apps">
                <AppsOverview />
              </SectionGate>
            } />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
    </HashRouter>
  );
}

export default App;
