
import React, { useState, useCallback } from 'react';
import HomeScreen from './components/HomeScreen';
import Workspace from './components/Workspace';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [projectDescription, setProjectDescription] = useState<string>('');

  const handleStartProject = useCallback((description: string) => {
    setProjectDescription(description);
    setAppState(AppState.WORKSPACE);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {appState === AppState.HOME ? (
        <HomeScreen onStartProject={handleStartProject} />
      ) : (
        <Workspace projectDescription={projectDescription} />
      )}
    </div>
  );
};

export default App;
