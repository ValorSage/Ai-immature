
import React, { useState } from 'react';
import { FileNode, FileType } from '../types';
import { FileIcon } from './icons/FileIcon';
import { FolderIcon, FolderOpenIcon } from './icons/FolderIcon';

interface FileExplorerProps {
  fileSystem: FileNode[];
}

const FileEntry: React.FC<{ node: FileNode; onFileSelect: (file: FileNode) => void; level?: number; }> = ({ node, onFileSelect, level = 0 }) => {
    const [isOpen, setIsOpen] = useState(true);

    if (node.type === FileType.FOLDER) {
        return (
            <div>
                <div 
                    className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-700" 
                    style={{ paddingLeft: `${level * 1.5 + 0.5}rem`}}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <FolderOpenIcon /> : <FolderIcon />}
                    <span className="ml-2">{node.name}</span>
                </div>
                {isOpen && node.children && (
                    <div>
                        {node.children.map(child => <FileEntry key={child.path} node={child} onFileSelect={onFileSelect} level={level + 1} />)}
                    </div>
                )}
            </div>
        );
    }
    
    return (
        <div 
            className="flex items-center p-1 rounded cursor-pointer hover:bg-gray-700" 
            style={{ paddingLeft: `${level * 1.5 + 0.5}rem`}}
            onClick={() => onFileSelect(node)}
        >
            <FileIcon />
            <span className="ml-2">{node.name}</span>
        </div>
    );
};

const FileExplorer: React.FC<FileExplorerProps> = ({ fileSystem }) => {
  const [activeFile, setActiveFile] = useState<FileNode | null>(null);

  const handleFileSelect = (file: FileNode) => {
    setActiveFile(file);
  };
  
  return (
    <div className="flex h-full text-gray-300">
      <div className="w-1/3 min-w-[250px] bg-gray-800 p-2 overflow-y-auto">
        {fileSystem.map(node => (
            <FileEntry key={node.path} node={node} onFileSelect={handleFileSelect} />
        ))}
      </div>
      <div className="w-2/3 flex-grow bg-gray-900 font-mono">
        {activeFile ? (
            <div className="h-full">
                <div className="p-3 bg-gray-800 border-b border-gray-700 text-sm">{activeFile.path}</div>
                <textarea
                    readOnly
                    value={activeFile.content || ''}
                    className="w-full h-[calc(100%-41px)] p-4 bg-transparent resize-none focus:outline-none text-sm leading-relaxed"
                />
            </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Select a file to view its content
          </div>
        )}
      </div>
    </div>
  );
};

export default FileExplorer;
