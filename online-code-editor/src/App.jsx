// online-code-editor/src/App.jsx

import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import './App.css';
// Note: We will use a separate CSS file for styling (see section 3)

const DEFAULT_CODE = {
    javascript: 'console.log("Hello, World!");',
    python: 'print("Hello, World!")',
    cpp: `#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}`,
    java: `class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}`,
    go: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}`,
    csharp: `using System;\n\npublic class Program\n{\n    public static void Main(string[] args)\n    {\n        Console.WriteLine("Hello, World!");\n    }\n}`,
    ruby: 'puts "Hello, World!"',
    swift: 'print("Hello, World!")',
};

function App() {
    // State Initialization
    const [language, setLanguage] = useState('javascript');
    const [code, setCode] = useState(DEFAULT_CODE.javascript); 
    const [output, setOutput] = useState('');
    // track previous language to decide when to replace editor contents
    const previousLanguageRef = useRef(language);

    // Effect to update default code when the language changes
    useEffect(() => {
        const newDefaultCode = DEFAULT_CODE[language] ?? '// Language not configured.';

        const previousLanguage = previousLanguageRef.current;
        const oldDefaultCode = DEFAULT_CODE[previousLanguage];

        // update only if current editor content equals the previous default (or is empty)
        if (code === oldDefaultCode || (typeof code === 'string' && code.trim() === '')) {
             setCode(newDefaultCode);
        }

        // update ref for next change
        previousLanguageRef.current = language;
        
    }, [language]); // Runs when 'language' state changes

    const handleEditorChange = (value) => {
        // Monaco may pass undefined; ensure we keep a string
        setCode(value ?? '');
    };

    const handleCompile = async () => {
        setOutput('Executing...');
        try {
            const response = await fetch('http://localhost:5000/execute', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    code,
                    language,
                    // Input is not sent in the body
                }),
            });

            if (!response.ok) {
                // If server sends a non-200 status (e.g., 400), throw an error to catch below
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.error) {
                setOutput(`Execution Error: ${data.error}\n\n${data.output}`);
            } else {
                setOutput(data.output);
            }

        } catch (error) {
            setOutput(`Failed to communicate with server: ${error.message}`);
            console.error('Error executing code:', error);
        }
    };

    return (
        <div className="app-container">
            <h1>Simple Online Code Editor 💻</h1>
            <h2>Developed By Harshal Ninawe</h2>
            <div className="controls">
                <select 
                    onChange={(e) => setLanguage(e.target.value)} 
                    value={language}
                >
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="cpp">C++</option>
                    <option value="java">Java</option>
                    <option value="go">Go</option>
                    <option value="csharp">C#</option>
                    <option value="ruby">Ruby</option>
                    <option value="swift">Swift</option>
                </select>
                <button onClick={handleCompile} className="run-button">Run Code</button>
            </div>
            
            <div className="editor-output-container">
                <div className="editor-section">
                    <Editor
                        height="100%"
                        width="100%"
                        language={language}
                        value={code} // This displays the default code
                        onChange={handleEditorChange}
                        theme="vs-dark"
                        options={{
                            fontSize: 14,
                            minimap: { enabled: false }
                        }}
                    />
                </div>

                <div className="output-section">
                    <h3>Program Output</h3>
                    <pre className="output-box">{output}</pre>
                </div>
            </div>
            
        </div>
    );
}

export default App;