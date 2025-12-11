import { GoogleGenAI, Type } from "@google/genai";
import { OperationType } from "../types";
import type { AiBonusContent } from "../types";

export const generateBonusContent = async (
  apiKey: string,
  gradeLevelDescription: string,
  operations: OperationType[]
): Promise<AiBonusContent> => {
  if (!apiKey) {
    return {
      wordProblem: "请先设置您的 Google Gemini API Key 才能生成 AI 内容。",
      jokeOrFact: "点击界面上的 '设置 API Key' 按钮进行配置。"
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const opsString = operations.join(', ');
    const prompt = `请生成一道适合练习 ${opsString} 的数学应用题（Word Problem），使用简体中文。
    难度描述为：'${gradeLevelDescription}'。
    另外，请提供一句简短有趣的数学小知识或给学生的鼓励语（也是简体中文）。`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            wordProblem: { type: Type.STRING, description: "一道基于所选运算的数学应用题 (中文)。" },
            jokeOrFact: { type: Type.STRING, description: "一句数学趣闻或鼓励语 (中文)。" }
          },
          required: ["wordProblem", "jokeOrFact"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AiBonusContent;

  } catch (error) {
    console.error("Gemini generation error:", error);
    return {
      wordProblem: "生成失败。请检查您的 API Key 是否正确，或额度是否充足。",
      jokeOrFact: "请尝试重新设置 API Key。"
    };
  }
};