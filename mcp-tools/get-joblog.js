/**
 * MCP Tool: get-joblog
 * 
 * Simulates retrieving joblog for a specific IBM i job
 * In production, this would connect to IBM i and run DSPJOBLOG or query QSYS2.JOBLOG_INFO
 * 
 * Parameters:
 *   - jobName: Job name
 *   - jobUser: Job user
 *   - jobNumber: Job number
 * 
 * Returns: Joblog messages for the specified job
 */

const fs = require('fs');
const path = require('path');

function execute(params) {
  const { jobName, jobUser, jobNumber } = params;
  
  // Read mock data
  const dataPath = path.join(__dirname, '../mock-data/joblog.json');
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  
  // Verify job matches
  if (data.jobName !== jobName || data.jobUser !== jobUser || data.jobNumber !== jobNumber) {
    return {
      success: false,
      toolName: 'get-joblog',
      message: `Job ${jobName}/${jobUser}/${jobNumber} not found`
    };
  }
  
  return {
    success: true,
    toolName: 'get-joblog',
    data: {
      jobName: data.jobName,
      jobUser: data.jobUser,
      jobNumber: data.jobNumber,
      messages: data.messages
    },
    message: `Retrieved ${data.messages.length} joblog messages`
  };
}

module.exports = { execute };

// Made with Bob
