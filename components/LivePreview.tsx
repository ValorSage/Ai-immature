
import React, { useMemo } from 'react';
import { FileNode, FileType } from '../types';

interface LivePreviewProps {
  fileSystem: FileNode[];
}

const findFile = (files: FileNode[], fileName: string): FileNode | null => {
    for (const file of files) {
        if (file.type === FileType.FILE && file.name === fileName) {
            return file;
        }
        if (file.type === FileType.FOLDER && file.children) {
            const found = findFile(file.children, fileName);
            if (found) return found;
        }
    }
    return null;
}

// Helper function to find a file by its path from the root.
const findFileByPath = (files: FileNode[], path: string): FileNode | null => {
    const normalizedPath = path.startsWith('./') ? path.substring(2) : path;
    const parts = normalizedPath.split('/').filter(p => p);
    
    let currentLevel: FileNode[] | undefined = files;
    
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!currentLevel) return null;

        const node = currentLevel.find(f => f.name === part);
        if (!node) return null;

        if (i === parts.length - 1) { // It's the last part of the path
            return node.type === FileType.FILE ? node : null;
        }

        if (node.type !== FileType.FOLDER) {
            // We have more path parts, but this isn't a folder
            return null;
        }
        currentLevel = node.children;
    }

    return null; // Path was empty or something went wrong
};


const LivePreview: React.FC<LivePreviewProps> = ({ fileSystem }) => {
  const htmlContent = useMemo(() => {
    const indexHtml = findFile(fileSystem, 'index.html');
    if (!indexHtml?.content) {
      return '<div style="color: white; font-family: sans-serif; padding: 2rem;">No index.html file found.</div>';
    }

    let processedHtml = indexHtml.content;

    // Regex to find <link> tags for CSS files and replace them with inline <style>
    const cssLinkRegex = /<link\s+.*?href=["'](?<href>.*?.css)["'].*?>/g;
    processedHtml = processedHtml.replace(cssLinkRegex, (match, href) => {
      const cssFile = findFileByPath(fileSystem, href);
      if (cssFile?.content) {
        return `<style>${cssFile.content}</style>`;
      }
      // If file not found, return an empty string to remove the broken link
      return '';
    });
    
    // Regex to find <script> tags with src for JS files and replace them with inline <script>
    const scriptSrcRegex = /<script\s+.*?src=["'](?<src>.*?.js)["'].*?><\/script>/g;
    processedHtml = processedHtml.replace(scriptSrcRegex, (match, src) => {
        const jsFile = findFileByPath(fileSystem, src);
        if (jsFile?.content) {
            return `<script>${jsFile.content}<\/script>`;
        }
        // If file not found, return an empty string to remove the broken script tag
        return '';
    });

    return processedHtml;
  }, [fileSystem]);

  return (
    <div className="w-full h-full bg-white">
      <iframe
        srcDoc={htmlContent}
        title="Live Preview"
        className="w-full h-full border-none"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};

export default LivePreview;
