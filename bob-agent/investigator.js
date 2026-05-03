/**
 * Bob's Investigation Agent
 * 
 * This is where Bob's reasoning and investigation logic lives.
 * Bob decides which MCP tools to call, interprets the results,
 * and provides analysis and recommendations.
 */

const findMsgwJobs = require('../mcp-tools/find-msgw-jobs');
const getJoblog = require('../mcp-tools/get-joblog');
const getCallstack = require('../mcp-tools/get-callstack');
const getSource = require('../mcp-tools/get-source');

/**
 * Main investigation function
 * Bob orchestrates the entire investigation process
 */
async function investigate() {
  const investigation = {
    steps: [],
    conclusion: null
  };

  // Step 1: Find jobs in MSGW
  const step1 = {
    stepNumber: 1,
    title: "Find Job in MSGW",
    bobThinking: "Let me check for jobs in MSGW state...",
    toolCall: { name: 'find-msgw-jobs', params: {} },
    toolResult: null,
    bobAnalysis: null
  };

  step1.toolResult = findMsgwJobs.execute();
  
  if (!step1.toolResult.success || step1.toolResult.data.length === 0) {
    step1.bobAnalysis = "No jobs found in MSGW state. Investigation complete.";
    investigation.steps.push(step1);
    investigation.conclusion = { status: 'no_issue', message: 'No MSGW jobs found' };
    return investigation;
  }

  const job = step1.toolResult.data[0];
  step1.bobAnalysis = `Found job ${job.jobName}/${job.jobUser}/${job.jobNumber} in MSGW. Let me investigate.`;
  investigation.steps.push(step1);

  // Step 2: Retrieve joblog
  const step2 = {
    stepNumber: 2,
    title: "Retrieve Joblog",
    bobThinking: "Retrieving joblog to understand what happened...",
    toolCall: {
      name: 'get-joblog',
      params: {
        jobName: job.jobName,
        jobUser: job.jobUser,
        jobNumber: job.jobNumber
      }
    },
    toolResult: null,
    bobAnalysis: null
  };

  step2.toolResult = getJoblog.execute(step2.toolCall.params);
  
  // Bob analyzes the joblog
  const errorMessages = step2.toolResult.data.messages.filter(m => m.severity >= 30);
  const cpf5027Messages = errorMessages.filter(m => m.messageId === 'CPF5027');
  
  if (cpf5027Messages.length > 0) {
    const msg = cpf5027Messages[0];
    step2.bobAnalysis = `I see error ${msg.messageId}: ${msg.text}. This is a record lock issue. The error occurred at statement ${msg.fromStatement} in program ${msg.fromProgram}.`;
  } else {
    step2.bobAnalysis = `Found ${errorMessages.length} error message(s) in the joblog.`;
  }
  
  investigation.steps.push(step2);

  // Step 3: Get call stack
  const step3 = {
    stepNumber: 3,
    title: "Get Call Stack",
    bobThinking: "Let me check the call stack to find the problematic program...",
    toolCall: {
      name: 'get-callstack',
      params: {
        jobName: job.jobName,
        jobUser: job.jobUser,
        jobNumber: job.jobNumber
      }
    },
    toolResult: null,
    bobAnalysis: null
  };

  step3.toolResult = getCallstack.execute(step3.toolCall.params);
  
  const topOfStack = step3.toolResult.data.callStack[0];
  step3.bobAnalysis = `The error occurred in program ${topOfStack.program} at line ${topOfStack.statement}. This is the program I need to examine.`;
  
  investigation.steps.push(step3);

  // Step 4: Retrieve RPG source
  const step4 = {
    stepNumber: 4,
    title: "Retrieve RPG Source",
    bobThinking: `Retrieving source code for ${topOfStack.program} around line ${topOfStack.statement}...`,
    toolCall: {
      name: 'get-source',
      params: {
        program: topOfStack.program,
        startLine: Math.max(1, parseInt(topOfStack.statement) - 10),
        endLine: parseInt(topOfStack.statement) + 10
      }
    },
    toolResult: null,
    bobAnalysis: null
  };

  step4.toolResult = getSource.execute(step4.toolCall.params);
  step4.bobAnalysis = "I can see the issue now. Let me analyze the code...";
  
  investigation.steps.push(step4);

  // Step 5: Root cause analysis
  const step5 = {
    stepNumber: 5,
    title: "Root Cause Analysis",
    bobThinking: "Analyzing the code pattern...",
    toolCall: null,
    toolResult: null,
    bobAnalysis: {
      findings: [
        "The CHAIN operation locks the record",
        "When CHAIN fails (%FOUND = *OFF), the lock is NOT automatically released",
        "The program tries to CHAIN again in a retry loop",
        "The job is now waiting for a lock it itself holds - classic deadlock",
        "This is a common RPG pattern error - missing UNLOCK after failed CHAIN"
      ],
      rootCause: "Missing UNLOCK operation after failed CHAIN in retry loop"
    }
  };
  
  investigation.steps.push(step5);

  // Step 6: Suggest fix
  const step6 = {
    stepNumber: 6,
    title: "Suggest RPG Fix",
    bobThinking: "Preparing the fix...",
    toolCall: null,
    toolResult: null,
    bobAnalysis: {
      fix: {
        description: "Add UNLOCK statement after failed CHAIN operation",
        code: `Chain (OrderData.OrderNum) ORDMAST;

If %Found(ORDMAST);
  // Update logic here
Else;
  UNLOCK ORDMAST;  // <-- ADD THIS LINE
  // Increment retry counter
  RetryCount += 1;
EndIf;`,
        explanation: "This releases the lock acquired by the failed CHAIN operation, preventing the deadlock."
      }
    }
  };
  
  investigation.steps.push(step6);

  // Step 7: Compile and test steps
  const step7 = {
    stepNumber: 7,
    title: "Compile & Test Steps",
    bobThinking: "Providing implementation steps...",
    toolCall: null,
    toolResult: null,
    bobAnalysis: {
      steps: [
        `Edit source member ${topOfStack.program} in QRPGLESRC`,
        `Add the UNLOCK statement after the failed CHAIN check`,
        `Compile: CRTBNDRPG PGM(MYLIB/${topOfStack.program}) SRCFILE(QRPGLESRC)`,
        `End the stuck job: ENDJOB JOB(${job.jobNumber}/${job.jobUser}/${job.jobName}) OPTION(*IMMED)`,
        `Retest the order processing to verify the fix`
      ]
    }
  };
  
  investigation.steps.push(step7);

  // Conclusion
  investigation.conclusion = {
    status: 'resolved',
    summary: `Job ${job.jobName}/${job.jobUser}/${job.jobNumber} is stuck in MSGW due to a missing UNLOCK after a failed CHAIN operation. This causes the job to deadlock itself when retrying. The fix is to add an UNLOCK statement in the error handling path.`,
    timeToResolve: 'Under 60 seconds',
    manualTimeEstimate: '20-40 minutes'
  };

  return investigation;
}

module.exports = { investigate };

// Made with Bob
