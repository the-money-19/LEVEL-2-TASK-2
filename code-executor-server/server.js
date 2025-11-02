// code-executor-server/server.js (API Integration)
const express = require('express');
const cors = require('cors');
const axios = require('axios'); // 💡 API client

const app = express();
const PORT = 5000; 

// --- Configuration for the Execution API (Piston) ---
const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute';

// Language mapping is crucial for Piston
const languageAliases = {
    javascript: 'javascript',
    python: 'python',
    cpp: 'c++', // Piston uses 'c++'
    
    // 💡 Added Languages:
    java: 'java',       // For Java (must also update App.jsx)
    go: 'go',           // For Go (must also update App.jsx)
    csharp: 'csharp',   // For C# (must also update App.jsx)
    ruby: 'ruby',       // For Ruby (must also update App.jsx)
    swift: 'swift',     // For Swift (must also update App.jsx)
    // ------------------
};
// ----------------------------------------------------

app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' })); 

// API endpoint to execute code
app.post('/execute', async (req, res) => {
    const { code, language } = req.body; 

    const lang = languageAliases[language];

    if (!lang) {
        return res.status(400).json({ error: `Unsupported language: ${language}` });
    }

    try {
        const response = await axios.post(PISTON_API_URL, {
            language: lang,
            version: '*', // Use the latest available version
            files: [
                {
                    content: code,
                },
            ],
            // Optional: You can specify stdin, args, etc.
        });
        
        // Piston's response structure
        const run = response.data.run;

        if (run.stderr) {
            // Execution or compilation error
            return res.json({ output: run.stderr, error: 'Execution Failed' });
        } else if (run.output) {
            // Successful execution
            return res.json({ output: run.output, error: null });
        } else {
            // Should not happen, but a fallback
            return res.json({ output: 'Execution completed with no output.', error: null });
        }

    } catch (error) {
        console.error('API Execution Error:', error.message);
        // Send a 500 error if the API request itself fails
        res.status(500).json({ error: 'Failed to connect to external execution service.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`✅ API Executor Backend running on http://localhost:${PORT}`);
});