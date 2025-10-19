
import React, { useState } from 'react';
import { FileNode, WorkspaceTab } from '../types';
import FileExplorer from './FileExplorer';
import LivePreview from './LivePreview';
import { EyeIcon } from './icons/EyeIcon';
import { CodeIcon } from './icons/CodeIcon';

interface PreviewPanelProps {
  fileSystem: FileNode[];
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({ fileSystem }) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(WorkspaceTab.PREVIEW);

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <div className="flex-shrink-0 border-b border-gray-700">
        <div className="flex">
          <TabButton
            label="Live Preview"
            icon={<EyeIcon />}
            isActive={activeTab === WorkspaceTab.PREVIEW}
            onClick={() => setActiveTab(WorkspaceTab.PREVIEW)}
          />
          <TabButton
            label="File Explorer"
            icon={<CodeIcon />}
            isActive={activeTab === WorkspaceTab.EXPLORER}
            onClick={() => setActiveTab(WorkspaceTab.EXPLORER)}
          />
        </div>
      </div>
      <div className="flex-grow overflow-auto">
        {activeTab === WorkspaceTab.PREVIEW ? (
          <LivePreview fileSystem={fileSystem} />
        ) : (
          <FileExplorer fileSystem={fileSystem} />
        )}
      </div>
    </div>
  );
};

interface TabButtonProps {
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick}) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
        isActive
            ? 'border-blue-500 text-white'
            : 'border-transparent text-gray-400 hover:text-white'
        }`}
    >
        {icon}
        {label}
    </button>
)

export default PreviewPanel;
