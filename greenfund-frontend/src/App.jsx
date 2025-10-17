import { Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { CommandPaletteProvider } from './contexts/CommandPaletteContext';
import Login from './pages/Login';
import routes from './routes.jsx';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LoadingScreen from './components/LoadingScreen';
import PageTransition from './components/PageTransition';

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
        // Add any other initialization logic here
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulated delay
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeApp();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, [location]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={
            <PageTransition>
              <Login setIsAuthenticated={setIsAuthenticated} />
            </PageTransition>
          } />
          <Route path="*" element={
            <PageTransition>
              <Login setIsAuthenticated={setIsAuthenticated} />
            </PageTransition>
          } />
        </Routes>
      </AnimatePresence>
    );
  }

  return (
    <motion.div 
      className="app-layout"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Sidebar />
      <main className="main-content">
  <Navbar showSearch={false} />
        <div className="page-container">
          <AnimatePresence mode="wait">
            <Suspense fallback={<LoadingScreen />}>
              <Routes location={location} key={location.pathname}>
                {routes.map(({ path, component: Component }) => (
                  <Route
                    key={path}
                    path={path}
                    element={
                      <PageTransition>
                        <Component />
                      </PageTransition>
                    }
                  />
                ))}
              </Routes>
            </Suspense>
          </AnimatePresence>
        </div>
      </main>
    </motion.div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <CommandPaletteProvider>
          <AppContent />
        </CommandPaletteProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;