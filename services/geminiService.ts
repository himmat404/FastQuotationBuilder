import { GoogleGenAI, Type } from "@google/genai";
import { QuotationData, INITIAL_DATA } from "../types";

const parseQuotationPrompt = `
You are an intelligent assistant that extracts invoice/quotation details from unstructured text.
Your task is to map the user's input into a JSON structure matching a quotation object.
Use the provided default values if specific fields are missing in the input.
Extract items, quantities, prices, and customer details.
`;

export const smartFillQuotation = async (inputText: string): Promise<Partial<QuotationData> | null> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key not found");
      return null;
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Extract quotation data from this text: "${inputText}". 
      
      Return a JSON object. structure:
      {
        "billTo": { "name": "string", "mobile": "string", "placeOfSupply": "string" },
        "items": [ { "description": "string", "hsn": "string", "qty": number, "rate": number, "taxPercent": number, "mrp": number } ],
        "quotationDate": "YYYY-MM-DD",
        "expiryDate": "YYYY-MM-DD"
      }
      
      If dates are relative (e.g., 'today'), calculate based on current date.
      Default taxPercent to 18 if not specified.
      Default HSN to '85078000' if not specified.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            billTo: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                mobile: { type: Type.STRING },
                placeOfSupply: { type: Type.STRING },
              }
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  hsn: { type: Type.STRING },
                  qty: { type: Type.NUMBER },
                  rate: { type: Type.NUMBER },
                  mrp: { type: Type.NUMBER },
                  taxPercent: { type: Type.NUMBER },
                }
              }
            },
            quotationDate: { type: Type.STRING },
            expiryDate: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};