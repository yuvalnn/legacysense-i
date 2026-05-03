/**
 * MCP Tool: find-msgw-jobs
 * 
 * Simulates finding jobs in MSGW (Message Wait) state on IBM i
 * In production, this would connect to IBM i and run WRKACTJOB or query system APIs
 * 
 * Returns: Array of jobs in MSGW state
 */

const fs = require('fs');
const path = require('path');

function execute() {
  // Read mock data
  const dataPath = path.join(__dirname, '../mock-data/jobs.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  
  // Filter for MSGW jobs
  const msgwJobs = data.jobs.filter(job => job.jobStatus === 'MSGW');
  
  return {
    success: true,
    toolName: 'find-msgw-jobs',
    data: msgwJobs,
    message: `Found ${msgwJobs.length} job(s) in MSGW state`
  };
}

module.exports = { execute };

// Made with Bob
