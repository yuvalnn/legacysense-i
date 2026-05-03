/**
 * LegacySense i - Interactive Console
 */

const consoleOutput = document.getElementById('consoleOutput');
const consoleInput = document.getElementById('consoleInput');

// Handle enter key
consoleInput.addEventListener('keypress', async (e) => {
    if (e.key === 'Enter') {
        const command = consoleInput.value.trim();
        if (command) {
            consoleInput.value = '';
            await handleCommand(command);
        }
    }
});

// Handle job selection
function selectJob(jobId) {
    consoleInput.value = `investigate job ${jobId.split('/')[2]}`;
    consoleInput.focus();
}

// Clear console
function clearConsole() {
    consoleOutput.innerHTML = `
        <div class="console-line system">
            <span class="prompt">system:</span>
            <span class="text">Console cleared. Ready for new investigation.</span>
        </div>
    `;
}

// Handle commands
async function handleCommand(command) {
    // Show user input
    addLine('user', command);
    
    const cmd = command.toLowerCase();
    
    if (cmd === 'help') {
        addLine('system', 'Available commands:');
        addLine('system', '  investigate job <number> - Start investigation');
        addLine('system', '  clear - Clear console');
        addLine('system', '  help - Show this help');
    } else if (cmd.includes('investigate')) {
        await runInvestigation();
    } else {
        addLine('system', `Unknown command: ${command}. Type 'help' for available commands.`);
    }
}

// Get random status message
function getRandomStatus() {
    const statuses = [
        'Bob is thinking...',
        'Calling MCP tool...',
        'Analyzing results...',
        'Processing data...',
        'Examining context...'
    ];
    return statuses[Math.floor(Math.random() * statuses.length)];
}

// Random delay between 2.0 and 3.0 seconds
function randomDelay() {
    return 2000 + Math.random() * 1000;
}

// Run investigation
async function runInvestigation() {
    addLine('bob', 'Starting investigation...');
    await sleep(800);
    
    try {
        const response = await fetch('/api/investigate');
        const data = await response.json();
        
        // Process each step
        for (let i = 0; i < data.steps.length; i++) {
            const step = data.steps[i];
            
            // Show status before step (except first step)
            if (i > 0) {
                const statusMsg = getRandomStatus();
                const statusId = addLine('system', statusMsg);
                await sleep(randomDelay());
                removeLineById(statusId);
            }
            
            await displayStep(step);
        }
        
        // Show conclusion
        const statusId = addLine('system', 'Finalizing investigation...');
        await sleep(randomDelay());
        removeLineById(statusId);
        
        addLine('bob', '─'.repeat(60), 'success');
        addLine('bob', '✓ Investigation Complete', 'success');
        addLine('bob', data.conclusion.summary, 'success');
        addLine('bob', `Time saved: ${data.conclusion.manualTimeEstimate} → ${data.conclusion.timeToResolve}`, 'success');
        
    } catch (error) {
        addLine('system', `Error: ${error.message}`);
    }
}

// Display investigation step
async function displayStep(step) {
    // Bob's thinking
    if (step.bobThinking) {
        addLine('bob', step.bobThinking);
        await sleep(500);
    }
    
    // Tool call
    if (step.toolCall) {
        const params = step.toolCall.params ? 
            Object.entries(step.toolCall.params)
                .map(([k, v]) => `${k}="${v}"`)
                .join(', ') : '';
        addLine('tool', `→ ${step.toolCall.name}(${params})`);
        await sleep(600);
    }
    
    // Analysis
    if (step.bobAnalysis) {
        displayAnalysis(step);
    }
}

// Display analysis based on step type
function displayAnalysis(step) {
    // Step 2 - Show error
    if (step.stepNumber === 2 && typeof step.bobAnalysis === 'string') {
        addLine('bob', step.bobAnalysis, 'highlight');
    }
    // Step 3 - Found it!
    else if (step.stepNumber === 3 && typeof step.bobAnalysis === 'string') {
        addLine('bob', '🎯 ' + step.bobAnalysis, 'highlight');
    }
    // Step 5 - Root cause
    else if (step.stepNumber === 5 && step.bobAnalysis.findings) {
        addLine('bob', 'Root Cause Analysis:');
        step.bobAnalysis.findings.forEach(finding => {
            addLine('bob', `  • ${finding}`);
        });
        addLine('bob', `Root Cause: ${step.bobAnalysis.rootCause}`, 'highlight');
    }
    // Step 6 - Fix
    else if (step.stepNumber === 6 && step.bobAnalysis.fix) {
        addLine('bob', step.bobAnalysis.fix.description);
        addCodeBlock(step.bobAnalysis.fix.code);
        addLine('bob', step.bobAnalysis.fix.explanation);
    }
    // Step 7 - Steps
    else if (step.stepNumber === 7 && step.bobAnalysis.steps) {
        addLine('bob', 'Implementation Steps:');
        step.bobAnalysis.steps.forEach((s, i) => {
            addLine('bob', `  ${i + 1}. ${s}`);
        });
    }
    // Default
    else if (typeof step.bobAnalysis === 'string') {
        addLine('bob', step.bobAnalysis);
    }
}

// Add line to console
function addLine(type, text, className = '') {
    const line = document.createElement('div');
    line.className = `console-line ${type} ${className}`;
    line.id = `line-${Date.now()}-${Math.random()}`;
    
    const prompt = document.createElement('span');
    prompt.className = 'prompt';
    prompt.textContent = `${type}:`;
    
    const textSpan = document.createElement('span');
    textSpan.className = 'text';
    textSpan.textContent = text;
    
    line.appendChild(prompt);
    line.appendChild(textSpan);
    
    consoleOutput.appendChild(line);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
    
    return line.id;
}

// Remove line by ID
function removeLineById(id) {
    const line = document.getElementById(id);
    if (line) {
        line.remove();
    }
}

// Add code block
function addCodeBlock(code) {
    const line = document.createElement('div');
    line.className = 'console-line bob';
    
    const prompt = document.createElement('span');
    prompt.className = 'prompt';
    prompt.textContent = 'bob:';
    
    const codeBlock = document.createElement('div');
    codeBlock.className = 'code-block';
    codeBlock.textContent = code;
    
    const container = document.createElement('span');
    container.className = 'text';
    container.appendChild(codeBlock);
    
    line.appendChild(prompt);
    line.appendChild(container);
    
    consoleOutput.appendChild(line);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

// Sleep utility
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Focus input on load
window.addEventListener('load', () => {
    consoleInput.focus();
});

// Made with Bob
