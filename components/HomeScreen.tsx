
import React, { useState } from 'react';

interface HomeScreenProps {
  onStartProject: (description: string) => void;
}

const TEMPLATES = [
  "A modern portfolio website with a project gallery and contact form.",
  "An e-commerce landing page for a new sneaker brand.",
  "A personal blog with a clean, minimalist design and markdown support.",
];

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartProject }) => {
  const [description, setDescription] = useState('');

  const handleStart = () => {
    if (description.trim()) {
      onStartProject(description.trim());
    }
  };
  
  const handleTemplateClick = (template: string) => {
    setDescription(template);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-900">
      <div className="w-full max-w-3xl text-center">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text mb-4">
          Build Your App with AI
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-8">
          Describe your application idea, and let our AI assistant generate the code for you in real-time.
        </p>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-2 shadow-lg w-full mb-8">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., A simple to-do list app with a dark mode toggle..."
            className="w-full h-32 p-4 bg-transparent text-gray-200 placeholder-gray-500 resize-none focus:outline-none"
          />
        </div>

        <div className="mb-8">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Or start with a template</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {TEMPLATES.map((template, index) => (
                    <button 
                        key={index} 
                        onClick={() => handleTemplateClick(template)}
                        className="bg-gray-800/50 border border-gray-700 p-4 rounded-lg text-left text-gray-300 hover:bg-gray-700/50 hover:border-blue-500 transition-all duration-200 h-full"
                    >
                        {template}
                    </button>
                ))}
            </div>
        </div>

        <button
          onClick={handleStart}
          disabled={!description.trim()}
          className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
        >
          Start Building
        </button>
        <p className="text-xs text-gray-600 mt-4">
            Note: Your Gemini API key is securely accessed from environment variables.
        </p>
      </div>
    </div>
  );
};

export default HomeScreen;
