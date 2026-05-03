/**
 * MCP Tool: get-callstack
 * 
 * Simulates retrieving call stack for a specific IBM i job
 * In production, this would connect to IBM i and run DSPJOB OPTION(*STACK) or query system APIs
 * 
 * Parameters:
 *   - jobName: Job name
 *   - jobUser: Job user
 *   - jobNumber: Job number
 * 
 * Returns: Call stack for the specified job
 */

const fs = require('fs');
const path = require('path');

function execute(params) {
  const { jobName, jobUser, jobNumber } = params;
  
  // Read mock data
  const dataPath = path.join(__dirname, '../mock-data/callstack.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  
  // Verify job matches
  if (data.jobName !== jobName || data.jobUser !== jobUser || data.jobNumber !== jobNumber) {
    return {
      success: false,
      toolName: 'get-callstack',
      message: `Job ${jobName}/${jobUser}/${jobNumber} not found`
    };
  }
  
  return {
    success: true,
    toolName: 'get-callstack',
    data: {
      jobName: data.jobName,
      jobUser: data.jobUser,
      jobNumber: data.jobNumber,
      callStack: data.callStack
    },
    message: `Retrieved call stack with ${data.callStack.length} levels`
  };
}

module.exports = { execute };

// Made with Bob
