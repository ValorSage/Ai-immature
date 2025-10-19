
import React, { useState, useEffect, useCallback } from 'react';
import ChatPanel from './ChatPanel';
import PreviewPanel from './PreviewPanel';
import { FileNode, Message, AiResponse, FileType, AiAction } from '../types';
import { generateProject } from '../services/geminiService';

interface WorkspaceProps {
  projectDescription: string;
}

const updateFileSystem = (files: FileNode[], action: AiAction): FileNode[] => {
    const parts = action.path.split('/').filter(p => p);
    let currentLevel = files;

    for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        let folder = currentLevel.find(f => f.name === part && f.type === FileType.FOLDER);
        if (!folder) {
            // This case should ideally be handled by AI creating folders first.
            // For simplicity, we create them if they don't exist.
            const newFolder: FileNode = { name: part, type: FileType.FOLDER, path: parts.slice(0, i + 1).join('/'), children: [] };
            currentLevel.push(newFolder);
            folder = newFolder;
        }
        currentLevel = folder.children!;
    }

    const fileName = parts[parts.length - 1];

    switch (action.action) {
        case 'CREATE_FILE':
        case 'UPDATE_FILE':
            const existingFileIndex = currentLevel.findIndex(f => f.name === fileName);
            const newFile: FileNode = { name: fileName, type: FileType.FILE, path: action.path, content: action.content };
            if (existingFileIndex > -1) {
                currentLevel[existingFileIndex] = newFile;
            } else {
                currentLevel.push(newFile);
            }
            break;
        case 'DELETE_FILE':
            return files.filter(f => f.path !== action.path); // Simplified deletion
    }

    return [...files];
};


const Workspace: React.FC<WorkspaceProps> = ({ projectDescription }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [fileSystem, setFileSystem] = useState<FileNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const processAiResponse = (aiResponse: AiResponse) => {
      setFileSystem(prevFileSystem => {
          let newFileSystem = [...prevFileSystem];
          aiResponse.actions.forEach(action => {
              newFileSystem = updateFileSystem(newFileSystem, action);
          });
          return newFileSystem;
      });
      setMessages(prev => [...prev, { sender: 'ai', text: aiResponse.response }]);
  };

  const handleSendMessage = useCallback(async (text: string) => {
    const userMessage: Message = { sender: 'user', text };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const aiResponse = await generateProject(text, fileSystem);
      processAiResponse(aiResponse);
    } catch (error) {
      console.error("Error generating project:", error);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [fileSystem]);
  
  useEffect(() => {
    const initializeProject = async () => {
      setMessages([{ sender: 'ai', text: `Got it! Scaffolding a project for: "${projectDescription}"` }]);
      try {
        const initialPrompt = `Create a basic file structure for a web project based on this description: "${projectDescription}".
1.  Create an \`index.html\` file that links to a CSS file and a JavaScript file.
2.  Create a \`styles.css\` file with some basic default styling (e.g., body background, font-family).
3.  Create a \`script.js\` file, which can be empty for now.
4.  Make sure the \`index.html\` also includes the Tailwind CSS script in its <head>: \`<script src="https://cdn.tailwindcss.com"></script>\`.
Please generate a welcoming response to the user confirming the project setup.`;
        const aiResponse = await generateProject(initialPrompt, []);
        processAiResponse(aiResponse);
      } catch (error) {
        console.error("Error initializing project:", error);
        setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I couldn\'t initialize the project. Please describe your project again.' }]);
      } finally {
        setIsLoading(false);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    initializeProject();
  }, [projectDescription]);


  return (
    <div className="flex h-screen bg-gray-900">
      <div className="w-1/3 min-w-[400px] border-r border-gray-700 flex flex-col">
        <ChatPanel messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
      <div className="w-2/3 flex-grow">
        <PreviewPanel fileSystem={fileSystem} />
      </div>
    </div>
  );
};

export default Workspace;
