/**
 * MCP Tool: get-source
 * 
 * Simulates retrieving RPG source code from IBM i
 * In production, this would connect to IBM i and read from source physical files
 * 
 * Parameters:
 *   - program: Program name
 *   - startLine: Starting line number (optional)
 *   - endLine: Ending line number (optional)
 * 
 * Returns: Source code for the specified program
 */

const fs = require('fs');
const path = require('path');

function execute(params) {
  const { program, startLine, endLine } = params;
  
  // Map program name to source file
  const sourceFiles = {
    'ORDUPD': 'ordupd.rpgle'
  };
  
  const sourceFile = sourceFiles[program];
  
  if (!sourceFile) {
    return {
      success: false,
      toolName: 'get-source',
      message: `Source for program ${program} not found`
    };
  }
  
  // Read source file
  const sourcePath = path.join(__dirname, '../mock-data', sourceFile);
  const sourceContent = fs.readFileSync(sourcePath, 'utf8');
  const lines = sourceContent.split('\n');
  
  // Extract requested lines if specified
  let extractedLines = lines;
  let lineStart = 1;
  let lineEnd = lines.length;
  
  if (startLine && endLine) {
    lineStart = Math.max(1, startLine);
    lineEnd = Math.min(lines.length, endLine);
    extractedLines = lines.slice(lineStart - 1, lineEnd);
  }
  
  return {
    success: true,
    toolName: 'get-source',
    data: {
      program: program,
      sourceFile: sourceFile,
      startLine: lineStart,
      endLine: lineEnd,
      totalLines: lines.length,
      lines: extractedLines
    },
    message: `Retrieved source for ${program} (lines ${lineStart}-${lineEnd})`
  };
}

module.exports = { execute };

// Made with Bob
