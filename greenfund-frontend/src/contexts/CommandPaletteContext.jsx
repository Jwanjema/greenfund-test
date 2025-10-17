import { createContext, useContext, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CommandPaletteContext = createContext();

export function CommandPaletteProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Sample commands - in a real app, these would be dynamic
  const commands = [
    { id: 'new-scan', label: 'New Soil Scan', icon: 'science', action: () => {} },
    { id: 'view-farms', label: 'View All Farms', icon: 'terrain', action: () => {} },
    { id: 'generate-report', label: 'Generate Report', icon: 'description', action: () => {} },
    { id: 'analyze-data', label: 'Analyze Farm Data', icon: 'insights', action: () => {} },
    { id: 'view-credits', label: 'View Carbon Credits', icon: 'savings', action: () => {} },
    // Add more commands as needed
  ];

  const filteredCommands = commands.filter(command =>
    command.label.toLowerCase().includes(search.toLowerCase())
  );

  const togglePalette = () => setIsOpen(!isOpen);

  return (
    <CommandPaletteContext.Provider value={{ togglePalette }}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="command-palette-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              className="command-palette"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <div className="command-palette__search">
                <span className="command-palette__search-icon">⌘</span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search commands..."
                  autoFocus
                />
                <kbd className="command-palette__kbd">ESC to close</kbd>
              </div>
              <div className="command-palette__results">
                {filteredCommands.map(command => (
                  <button
                    key={command.id}
                    className="command-palette__item"
                    onClick={() => {
                      command.action();
                      setIsOpen(false);
                    }}
                  >
                    <span className="command-palette__item-icon">
                      <i className="material-icons">{command.icon}</i>
                    </span>
                    <span className="command-palette__item-label">
                      {command.label}
                    </span>
                    <kbd className="command-palette__item-shortcut">⏎</kbd>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </CommandPaletteContext.Provider>
  );
}

export const useCommandPalette = () => useContext(CommandPaletteContext);