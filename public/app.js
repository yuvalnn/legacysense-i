/**
 * LegacySense i - Frontend Application
 * 
 * Handles the UI interaction and displays Bob's investigation process
 */

// DOM elements
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const investigationDiv = document.getElementById('investigation');
const conclusionDiv = document.getElementById('conclusion');

// State
let investigationData = null;

// Event listeners
startBtn.addEventListener('click', startInvestigation);
resetBtn.addEventListener('click', resetInvestigation);

/**
 * Start the investigation
 */
async function startInvestigation() {
    // Disable start button
    startBtn.disabled = true;
    startBtn.innerHTML = 'Investigating... <span class="loading"></span>';
    
    // Clear previous results
    investigationDiv.innerHTML = '';
    conclusionDiv.innerHTML = '';
    investigationDiv.classList.remove('hidden');
    conclusionDiv.classList.add('hidden');
    
    try {
        // Call the API
        const response = await fetch('/api/investigate');
        investigationData = await response.json();
        
        // Display steps one by one with delay
        for (let i = 0; i < investigationData.steps.length; i++) {
            await displayStep(investigationData.steps[i], i);
            await sleep(800); // Delay between steps for demo effect
        }
        
        // Display conclusion
        await sleep(500);
        displayConclusion(investigationData.conclusion);
        
        // Enable reset button
        resetBtn.disabled = false;
        startBtn.innerHTML = 'Start Investigation';
        
    } catch (error) {
        console.error('Investigation failed:', error);
        investigationDiv.innerHTML = `
            <div class="step">
                <div class="bob-analysis" style="background: #ffebee; color: #c62828;">
                    ❌ Investigation failed: ${error.message}
                </div>
            </div>
        `;
        startBtn.disabled = false;
        startBtn.innerHTML = 'Start Investigation';
    }
}

/**
 * Display a single investigation step
 */
async function displayStep(step, index) {
    const stepDiv = document.createElement('div');
    stepDiv.className = 'step';
    
    let content = `
        <div class="step-header">
            <div class="step-number">${step.stepNumber}</div>
            <div class="step-title">${step.title}</div>
            <div class="step-status">✓</div>
        </div>
    `;
    
    // Bob's thinking
    if (step.bobThinking) {
        content += `<div class="bob-thinking">${step.bobThinking}</div>`;
    }
    
    // Tool call
    if (step.toolCall) {
        const params = step.toolCall.params ? 
            Object.entries(step.toolCall.params)
                .map(([k, v]) => `${k}: "${v}"`)
                .join(', ') : '';
        content += `
            <div class="tool-call">
                <div class="tool-call-label">🔧 MCP Tool Call:</div>
                ${step.toolCall.name}(${params})
            </div>
        `;
    }
    
    // Bob's analysis - special handling for different step types
    if (step.bobAnalysis) {
        content += renderAnalysis(step);
    }
    
    stepDiv.innerHTML = content;
    investigationDiv.appendChild(stepDiv);
    
    // Scroll into view
    stepDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Render analysis based on step type
 */
function renderAnalysis(step) {
    let html = '';
    
    // Step 3 - Highlight the "found it" moment
    if (step.stepNumber === 3 && typeof step.bobAnalysis === 'string') {
        html += `
            <div class="highlight-box found-it">
                <strong>🎯 Found it!</strong><br>
                ${step.bobAnalysis}
            </div>
        `;
    }
    // Step 5 - Root cause analysis
    else if (step.stepNumber === 5 && step.bobAnalysis.findings) {
        html += `
            <div class="bob-analysis">
                <strong>Root Cause Analysis:</strong>
                <ul class="findings-list">
                    ${step.bobAnalysis.findings.map(f => `<li>${f}</li>`).join('')}
                </ul>
                <div class="highlight-box" style="margin-top: 15px;">
                    <strong>Root Cause:</strong> ${step.bobAnalysis.rootCause}
                </div>
            </div>
        `;
    }
    // Step 6 - Suggest fix
    else if (step.stepNumber === 6 && step.bobAnalysis.fix) {
        html += `
            <div class="bob-analysis">
                <strong>${step.bobAnalysis.fix.description}</strong>
                <div class="code-block">${escapeHtml(step.bobAnalysis.fix.code)}</div>
                <p style="margin-top: 10px;">${step.bobAnalysis.fix.explanation}</p>
            </div>
        `;
    }
    // Step 7 - Implementation steps
    else if (step.stepNumber === 7 && step.bobAnalysis.steps) {
        html += `
            <div class="bob-analysis">
                <strong>Implementation Steps:</strong>
                <ol class="steps-list">
                    ${step.bobAnalysis.steps.map(s => `<li>${s}</li>`).join('')}
                </ol>
            </div>
        `;
    }
    // Default - simple text analysis
    else if (typeof step.bobAnalysis === 'string') {
        html += `<div class="bob-analysis">${step.bobAnalysis}</div>`;
    }
    
    return html;
}

/**
 * Display the conclusion
 */
function displayConclusion(conclusion) {
    conclusionDiv.classList.remove('hidden');
    
    conclusionDiv.innerHTML = `
        <div class="conclusion-header">
            <h2>✅ Investigation Complete</h2>
        </div>
        
        <div class="conclusion-summary">
            ${conclusion.summary}
        </div>
        
        <div class="conclusion-stats">
            <div class="stat-box">
                <div class="stat-label">Status</div>
                <div class="stat-value">${conclusion.status.toUpperCase()}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Time to Resolve</div>
                <div class="stat-value">${conclusion.timeToResolve}</div>
            </div>
            <div class="stat-box">
                <div class="stat-label">Manual Time Estimate</div>
                <div class="stat-value">${conclusion.manualTimeEstimate}</div>
            </div>
        </div>
    `;
    
    conclusionDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Reset the investigation
 */
function resetInvestigation() {
    investigationDiv.innerHTML = '';
    conclusionDiv.innerHTML = '';
    investigationDiv.classList.add('hidden');
    conclusionDiv.classList.add('hidden');
    
    startBtn.disabled = false;
    resetBtn.disabled = true;
    investigationData = null;
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Utility: Sleep function
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Utility: Escape HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Made with Bob
