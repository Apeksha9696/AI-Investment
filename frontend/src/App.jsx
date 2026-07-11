import React from 'react';
import { AppProvider } from './context/AppContext';
import BackgroundDecor from './components/layout/BackgroundDecor';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ToastStack from './components/layout/ToastStack';
import SearchBar from './components/search/SearchBar';
import TerminalPage from './pages/TerminalPage';

export default function App() {
  return (
    <AppProvider>
      <BackgroundDecor />
      <Navbar>
        <SearchBar />
      </Navbar>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        <TerminalPage />
      </main>

      <Footer />
      <ToastStack />
    </AppProvider>
  );
}
