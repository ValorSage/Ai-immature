
import { GoogleGenAI } from "@google/genai";
// FIX: Imported FileType to resolve type errors in comparisons.
import { AiResponse, FileNode, FileType } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// FIX: Removed deprecated model initialization. The model name will be passed directly to the generateContent call.

const fileSystemToText = (files: FileNode[], indent = 0): string => {
  let result = '';
  const prefix = '  '.repeat(indent);
  for (const file of files) {
    // FIX: Corrected type comparison from a string 'FOLDER' to the enum `FileType.FOLDER`.
    result += `${prefix}- ${file.name}${file.type === FileType.FOLDER ? '/' : ''}\n`;
    // FIX: Corrected type comparison from a string 'FOLDER' to the enum `FileType.FOLDER`.
    if (file.type === FileType.FOLDER && file.children) {
      result += fileSystemToText(file.children, indent + 1);
    }
  }
  return result;
};


export const generateProject = async (prompt: string, fileSystem: FileNode[]): Promise<AiResponse> => {
  
  const systemInstruction = `You are an expert AI assistant that helps users build web applications.
You will receive a user prompt and the current file structure of the project.
Your task is to understand the user's request and generate the necessary code modifications.
You MUST respond ONLY with a single valid JSON object. Do not include markdown fences or any other text outside the JSON.
The JSON object must have the following structure:
{
  "thought": "<A brief step-by-step plan of what you will do>",
  "actions": [
    { "action": "CREATE_FILE", "path": "<path/to/file>", "content": "<file-content>" },
    { "action": "UPDATE_FILE", "path": "<path/to/file>", "content": "<new-file-content>" },
    { "action": "DELETE_FILE", "path": "<path/to/file>" }
  ],
  "response": "<A natural language message for the user summarizing what you did>"
}
The 'content' field must be a single string with newlines properly escaped (e.g., "\\n").
Ensure all HTML generated uses Tailwind CSS classes for styling by including '<script src="https://cdn.tailwindcss.com"></script>' in the <head>.
Analyze the user's request and the current file structure to determine the correct actions.
For example, if a file exists and the user asks to modify it, use "UPDATE_FILE", not "CREATE_FILE".
Current file structure:
${fileSystemToText(fileSystem)}
`;

  try {
    // FIX: Updated to use `ai.models.generateContent` and specified the model directly as per SDK guidelines.
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            responseMimeType: 'application/json',
        }
    });

    const text = response.text.trim();
    // Sometimes the model might wrap the JSON in markdown, so we strip it.
    const jsonString = text.replace(/^```json\n/, '').replace(/\n```$/, '');
    
    return JSON.parse(jsonString) as AiResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to get a valid response from the AI model.");
  }
};