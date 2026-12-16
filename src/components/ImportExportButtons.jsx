import React, { useRef, useState } from 'react';
import { exportScenariosToFile, importScenariosFromFile } from '../utils/importExport';

const ImportExportButtons = ({ scenarios, activeScenarioId, paymentStrategy, onImport }) => {
  const fileInputRef = useRef(null);
  const [importError, setImportError] = useState(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);

  // Handle export button click
  const handleExport = () => {
    exportScenariosToFile(scenarios, activeScenarioId, paymentStrategy);
  };

  // Handle import button click - trigger the file input
  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  // Handle file selection
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setImportError(null);
      setImportSuccess(false);
      
      // Use the import function to parse the file
      const importedData = await importScenariosFromFile(file);
      
      // Ask the user whether to merge or replace
      setPendingImport(importedData);
      e.target.value = null;
    } catch (error) {
      setImportError(error.message);
      setTimeout(() => setImportError(null), 5000);
    }
  };

  const confirmImport = (mode) => {
    onImport(pendingImport, mode);
    setPendingImport(null);
    setImportSuccess(true);
    setTimeout(() => setImportSuccess(false), 3000);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-4">
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Export Scenarios
        </button>
        
        <button
          onClick={handleImportClick}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          Import Scenarios
        </button>
        
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      
      {/* Error or success messages */}
      {importError && (
        <div className="p-3 bg-red-100 text-red-800 rounded">
          Error: {importError}
        </div>
      )}
      
      {pendingImport && (
        <div className="p-3 bg-gray-100 text-gray-800 rounded flex flex-col gap-2">
          <span>
            Import {pendingImport.scenarios.length} scenario(s): {pendingImport.scenarios.map(s => s.name).join(', ')}
          </span>
          <div className="flex gap-2">
            <button onClick={() => confirmImport('merge')} className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">
              Merge with existing
            </button>
            <button
              onClick={() => window.confirm('This replaces ALL existing scenarios. Continue?') && confirmImport('replace')}
              className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Replace all
            </button>
            <button onClick={() => setPendingImport(null)} className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400">
              Cancel
            </button>
          </div>
        </div>
      )}

      {importSuccess && (
        <div className="p-3 bg-green-100 text-green-800 rounded">
          Scenarios imported successfully!
        </div>
      )}
    </div>
  );
};

export default ImportExportButtons;