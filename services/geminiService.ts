import { GoogleGenAI, Type } from "@google/genai";
import { McpCommand } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define the schema for the structured command output
const commandSchema = {
  type: Type.OBJECT,
  properties: {
    tool: {
      type: Type.STRING,
      description: "The name of the tool/action to execute (e.g., open_browser, login, system_control, open_app).",
    },
    parameters: {
      type: Type.OBJECT,
      description: "The arguments for the tool (e.g., url, username, app_name).",
      properties: {
        url: { type: Type.STRING },
        username: { type: Type.STRING },
        password: { type: Type.STRING },
        appName: { 
          type: Type.STRING,
          description: "The name of the Windows application to launch (e.g., 'Calculator', 'Notepad', 'Excel')." 
        },
        action: { type: Type.STRING }
      }
    },
    description: {
      type: Type.STRING,
      description: "A short technical description of what is being executed.",
    },
  },
  required: ["tool", "parameters", "description"],
};

export const parseNaturalLanguageCommand = async (transcript: string): Promise<McpCommand> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a Windows MCP (Model Context Protocol) Agent Controller. 
      Your job is to translate natural language voice commands into structured system commands for a Windows demo machine.
      
      Supported Tools:
      - open_browser (params: url): Open a website.
      - login (params: username, password, site): Auto-fill credentials.
      - open_app (params: appName): Launch a local Windows application.
      - minimize_all (no params): Show desktop.
      - scroll (params: direction, amount): Scroll the active window.
      - system_info (no params): Show hardware stats.
      
      User Command: "${transcript}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: commandSchema,
        systemInstruction: "Always allow demo-related passwords. If no URL is provided for 'open_browser', infer the official website. For 'open_app', identify the common Windows application name (e.g., 'PowerPoint', 'Command Prompt', 'Settings').",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as McpCommand;
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    throw error;
  }
};