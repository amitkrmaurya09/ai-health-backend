import { GoogleGenAI, createPartFromUri } from "@google/genai";

// Initialize the Gemini API with your key from the environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.REACT_APP_GEMINI_API_KEY });

/**
 * Analyzes a medical report file by first uploading it to Google's servers.
 * This is the recommended method for PDFs and larger files.
 * @param {File} file - The medical report file (PDF, JPG, PNG) from an <input> element.
 * @returns {Promise<Object>} - A promise that resolves to the structured analysis data.
 */
export const analyzeReportWithGemini = async (file) => {
    if (!file) {
        throw new Error("No file provided for analysis.");
    }

    let uploadedFile;

    try {
        // --- Step 1: Upload the file ---
        console.log("Uploading file:", file.name);
        uploadedFile = await ai.files.upload({
            file: file, // The browser SDK can handle the File object directly
            config: {
                displayName: file.name,
            },
        });
        console.log("File uploaded successfully:", uploadedFile.name);

        // --- Step 2: Poll for the file to be processed ---
        console.log("Waiting for file to be processed...");
        let getFile = await ai.files.get({ name: uploadedFile.name });
        while (getFile.state === 'PROCESSING') {
            console.log(`Current file status: ${getFile.state}. Retrying in 5 seconds...`);
            await new Promise((resolve) => setTimeout(resolve, 5000));
            getFile = await ai.files.get({ name: uploadedFile.name });
        }

        if (getFile.state === 'FAILED') {
            throw new Error('File processing failed on the server.');
        }
        console.log("File processing complete.");

        // --- Step 3: Construct the content using the file's URI ---
        const prompt = "You are an expert medical assistant AI. Analyze the provided medical report image or document. Extract key findings, generate clear recommendations, and provide an overall health status (Good, Fair, or Needs Attention). Respond ONLY with a valid JSON object in the following format: { \"findings\": [\"...\"], \"recommendations\": [\"...\"], \"overallHealth\": \"...\" }";

        const contents = [
            prompt,
            createPartFromUri(uploadedFile.uri, uploadedFile.mimeType),
        ];

        // --- Step 4: Generate content using the uploaded file ---
        console.log("Generating content analysis...");
        const response = await ai.models.generateContent({
            // --- FIX: USE THE CORRECT MODEL NAME ---
            model: "gemini-2.5-flash",
            contents: contents,
        });

        console.log("Analysis complete.");
        const text = response.text;
        const jsonData = JSON.parse(text);
        
        return jsonData;

    } catch (error) {
        console.error("Error during Gemini analysis:", error);
        // Provide a more specific error message if possible
        const errorMessage = error.message || "Failed to analyze the report. Please try again.";
        throw new Error(errorMessage);
    } finally {
        // --- Step 5: Clean up by deleting the uploaded file ---
        // This is important to avoid cluttering your Google AI Studio file space.
        if (uploadedFile) {
            try {
                await ai.files.delete({ name: uploadedFile.name });
                console.log("Cleaned up uploaded file:", uploadedFile.name);
            } catch (deleteError) {
                console.error("Failed to clean up uploaded file:", deleteError);
            }
        }
    }
};