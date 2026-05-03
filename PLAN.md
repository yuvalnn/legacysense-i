# LegacySense i - Implementation Plan

## Project Overview
A proof-of-concept demonstrating how **IBM Bob acts as an intelligent investigation agent** that uses MCP-style mock tools to diagnose various IBM i MSGW (Message Wait) situations. Bob leads the investigation by calling MCP-style tools, collecting context, reasoning over the results, and suggesting a concrete next action.

**Key Concept**: User → Bob → MCP Tools → Bob's Reasoning → Solution

LegacySense i provides a **general IBM i MSGW investigation workflow** where Bob can diagnose different MSGW-related situations by gathering:
- Job status and state information
- Joblog messages and error codes
- Program call stack
- Relevant RPG source code snippets

Bob then analyzes this data to identify root causes and suggest fixes for various scenarios.
### The Value Proposition

**Without Bob**: 20-40 minutes of manual investigation
- Manually check WRKACTJOB for MSGW jobs
- Navigate through multiple 5250 screens
- Interpret cryptic error messages
- Search through joblog entries
- Analyze call stack manually
- Find and review source code
- Identify the root cause through trial and error

**With Bob**: Under 60 seconds
- Bob automatically finds MSGW jobs
- Bob retrieves and analyzes all relevant data
- Bob identifies the exact program and line number
- Bob explains the root cause clearly
- Bob suggests a concrete fix with compile steps

**Time Saved**: 95%+ reduction in investigation time


---

## Recommended Project Structure

```
legacysense-i/
├── package.json
├── README.md
├── server.js                    # Simple Express server
├── bob-agent/
│   └── investigator.js         # Bob's investigation logic
├── mcp-tools/
│   ├── find-msgw-jobs.js       # MCP Tool: Find jobs in MSGW
│   ├── get-joblog.js           # MCP Tool: Retrieve joblog
│   ├── get-callstack.js        # MCP Tool: Retrieve call stack
│   └── get-source.js           # MCP Tool: Retrieve RPG source
├── mock-data/
│   ├── jobs.json               # Mock job data
│   ├── joblog.json             # Mock joblog entries
│   ├── callstack.json          # Mock call stack
│   └── ordupd.rpgle            # Mock RPG source with bug
├── public/
│   ├── index.html              # Demo UI
│   ├── styles.css              # Styling
│   └── app.js                  # Frontend logic
└── docs/
    └── bob-contribution.md     # How Bob helped build this
```

---

## Architecture: Bob as the Central Agent

### The Flow
```
User Request
    ↓
IBM Bob (Investigation Agent)
    ↓
MCP Tools (Data Providers)
    ↓
Bob's Analysis & Reasoning
    ↓
Solution with RPG Fix
```

### Bob's Role
- **Decides** which MCP tools to call and in what order
- **Interprets** the data returned by tools
- **Reasons** about the root cause
- **Suggests** concrete RPG code fixes
- **Provides** compile and retest steps

### MCP Tools' Role
- **Provide data only** - no reasoning
- Simulate IBM i system commands
- Return structured mock data
- In production, would connect to real IBM i

---

## MCP Implementation (Lightweight Mock)

### What is MCP?
Model Context Protocol (MCP) enables AI agents like Bob to use tools to gather information and take actions. In this demo, we use a **lightweight mock implementation** of MCP-style tools.

### Mock MCP Tools
Each tool follows the MCP pattern:
- **Input**: Parameters (job name, program name, etc.)
- **Output**: Structured data (JSON)
- **No reasoning**: Tools only return data

**In Production**: These tools would connect to real IBM i systems using ODBC, SSH, or IBM i APIs.

**In Demo**: Tools return pre-defined mock data to simulate realistic scenarios.

---

## Sample POC Scenario

**For this proof-of-concept, we demonstrate one specific scenario**: Order processing job stuck in MSGW due to missing UNLOCK after failed CHAIN operation.

### Possible MSGW Scenarios (General)

LegacySense i can be extended to handle various MSGW situations:

1. **Record Lock Issues**
   - CPF5027: Record lock not obtained
   - Missing UNLOCK after failed operations
   - Deadlock between multiple jobs

2. **Data Conversion Errors**
   - Decimal data error from invalid text input with %DEC
   - Missing MONITOR/ON-ERROR around risky conversions
   - Invalid numeric data in character fields

3. **Inquiry Messages**
   - CPA messages waiting for operator response
   - Application prompts left unattended
   - File override conflicts requiring user action

4. **Application Logic Errors**
   - Error paths that leave jobs waiting indefinitely
   - Infinite loops waiting for conditions that never occur
   - Resource contention (files, data areas, locks)

### Demo Scenario: Record Lock (CPF5027)

**Specific scenario for this POC**: Order processing job stuck in MSGW due to RPG coding error

```mermaid
graph LR
    A[User: Job stuck] --> B[Bob: Find MSGW jobs]
    B --> C[MCP Tool: find-msgw-jobs]
    C --> D[Bob: Analyze job ORDPRC]
    D --> E[MCP Tool: get-joblog]
    E --> F[Bob: See CPF5027 error]
    F --> G[MCP Tool: get-callstack]
    G --> H[Bob: Identify ORDUPD program]
    H --> I[MCP Tool: get-source]
    I --> J[Bob: Find missing UNLOCK]
    J --> K[Bob: Suggest RPG fix]
```

**Mock Data Elements for Demo**:
- **Job**: `ORDPRC/QUSER/123456` in MSGW state
- **Error**: `CPF5027 - Record lock not obtained for file ORDMAST`
- **Program**: `ORDUPD` (RPG program at line 145)
- **Root Cause**: Missing `UNLOCK` operation after failed `CHAIN`
- **Fix**: Add `UNLOCK ORDMAST;` after the CHAIN operation

This scenario was chosen because it represents a common real-world RPG issue that is easy to understand and demonstrate.

### Why This is a Common RPG Issue

**The Problem Pattern**:
In RPG, when you use `CHAIN` to read a record, the system automatically places a lock on that record to prevent other jobs from modifying it. This is normally good - it ensures data integrity.

However, if the `CHAIN` operation fails (record not found), the lock is **not automatically released**. If your program then tries to `CHAIN` the same record again (perhaps in a retry loop), it will wait for the lock that it itself is holding - causing an immediate MSGW deadlock.

**Why It's Common**:
- Many RPG programmers assume locks are automatically released on failed operations
- The behavior is not intuitive - why would a failed read hold a lock?
- Legacy code often lacks explicit `UNLOCK` statements
- The issue only manifests under specific timing conditions
- Error handling code paths are often not thoroughly tested

**The Fix**:
Always explicitly `UNLOCK` the file after a failed `CHAIN` operation:
```rpg
CHAIN (OrderNum) ORDMAST;
IF NOT %FOUND(ORDMAST);
  UNLOCK ORDMAST;  // Release the lock before retry or error handling
  // handle not found scenario
ENDIF;
```

This pattern prevents the job from deadlocking itself and is a best practice in modern RPG development.

---

## Investigation Flow (Demo Steps)

Bob leads the investigation by calling MCP-style tools, collecting context, reasoning over the results, and suggesting a concrete next action.

### Step 1: Find Job in MSGW
- **Bob**: "Let me check for jobs in MSGW state..."
- **MCP Tool**: `find-msgw-jobs()` → Returns `ORDPRC/QUSER/123456`
- **Bob**: "Found job ORDPRC in MSGW. Let me investigate."

### Step 2: Retrieve Joblog
- **Bob**: "Retrieving joblog to understand what happened..."
- **MCP Tool**: `get-joblog('ORDPRC/QUSER/123456')` → Returns log entries
- **Bob**: "I see error CPF5027: Record lock not obtained for file ORDMAST"

### Step 3: Get Call Stack
- **Bob**: "Let me check the call stack to find the problematic program..."
- **MCP Tool**: `get-callstack('ORDPRC/QUSER/123456')` → Returns stack
- **Bob**: "The error occurred in program ORDUPD at line 145"

### Step 4: Retrieve RPG Source
- **Bob**: "Retrieving source code for ORDUPD around line 145..."
- **MCP Tool**: `get-source('ORDUPD', 140, 150)` → Returns RPG snippet
- **Bob**: "I can see the issue now..."

### Step 5: Root Cause Analysis
- **Bob's Reasoning**:
  - "Let me trace where this error originates..."
  - "Found it — program ORDUPD at line 145"
  - "The CHAIN operation locks the record"
  - "When CHAIN fails (%FOUND = *OFF), the lock is NOT automatically released"
  - "The program tries to CHAIN again in a retry loop"
  - "The job is now waiting for a lock it itself holds - classic deadlock"
  - "This is a common RPG pattern error - missing UNLOCK after failed CHAIN"

### Step 6: Suggest RPG Fix
- **Bob**: "Here's the fix needed in ORDUPD.rpgle:"
  ```rpg
  CHAIN (OrderNum) ORDMAST;
  IF NOT %FOUND(ORDMAST);
    UNLOCK ORDMAST;  // <-- ADD THIS LINE
    // handle not found
  ENDIF;
  ```

### Step 7: Compile & Test Steps
- **Bob**: "To implement this fix:"
  1. Edit source member ORDUPD in QRPGLESRC
  2. Compile: `CRTBNDRPG PGM(MYLIB/ORDUPD) SRCFILE(QRPGLESRC)`
  3. End the stuck job: `ENDJOB JOB(123456/QUSER/ORDPRC) OPTION(*IMMED)`
  4. Retest the order processing

**Demo Duration**: Under 90 seconds for complete investigation

---

## UI Design Concept

**Layout**:
```
┌─────────────────────────────────────────┐
│  LegacySense i - IBM i MSGW Responder   │
│  Powered by IBM Bob                     │
├─────────────────────────────────────────┤
│  [Start Investigation] [Reset]          │
├─────────────────────────────────────────┤
│  Step 1: Discovery          [✓]         │
│  ┌───────────────────────────────────┐  │
│  │ Job: ORDPRC/QUSER/123456          │  │
│  │ Status: MSGW                      │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Step 2: Joblog Analysis    [...]       │
│  ┌───────────────────────────────────┐  │
│  │ CPF5027: Record lock not obtained │  │
│  │ File: ORDMAST                     │  │
│  └───────────────────────────────────┘  │
│                                         │
│  [Additional steps appear as demo runs] │
└─────────────────────────────────────────┘
```

**Visual Elements**:
- Progress indicators for each step
- Syntax highlighting for RPG code
- Color coding: Red (errors), Yellow (warnings), Green (success)
- Smooth transitions between steps
- "Thinking..." animations during tool execution

---

## Technology Stack

**Backend**:
- Node.js (v18+)
- Express.js (^4.18.0)
- No database needed (all mock data in JSON files)

**Frontend**:
- Vanilla JavaScript (no framework overhead)
- CSS3 for animations
- Fetch API for backend communication

**Development**:
- nodemon for auto-reload during development
- Simple npm scripts for start/dev

---

## Key Features

1. **Bob as Central Agent**
   - Bob decides which tools to call
   - Bob interprets all tool results
   - Bob performs root cause analysis
   - Bob suggests concrete fixes

2. **Lightweight MCP Mock**
   - Simple tool interface: `execute(params) => data`
   - No complex MCP infrastructure
   - Clear separation: tools provide data, Bob reasons
   - Production-ready pattern (just swap mock for real connections)

3. **Realistic Scenario**
   - Based on actual IBM i MSGW situations
   - Authentic RPG code with real bug pattern
   - Practical fix that developers would use

4. **Demo-Friendly**
   - Auto-play through investigation
   - Clear visualization of Bob's reasoning
   - Shows tool calls and Bob's analysis
   - Under 90 seconds total

---

## Bob's Contribution Documentation

The project will include `docs/bob-contribution.md` documenting:
- How Bob helped plan the architecture
- Tool design decisions made with Bob
- Mock data scenario creation process
- UI/UX recommendations from Bob
- Testing and refinement iterations

---

## Success Criteria

✅ Demo completes in under 90 seconds
✅ Bob clearly acts as the investigation agent
✅ MCP tools provide data, Bob provides reasoning
✅ Shows concrete RPG code fix
✅ Includes compile and retest steps
✅ No real IBM i connection required
✅ Simple, focused architecture
✅ Documented Bob's role in development

---

## Implementation Checklist

- [ ] Set up minimal Node.js project structure
- [ ] Create mock data files (jobs, joblog, callstack, RPG source with bug)
- [ ] Implement 4 simple MCP-style mock tools
- [ ] Create Bob's investigation agent logic
- [ ] Build simple Express API endpoint
- [ ] Create web UI showing Bob's reasoning process
- [ ] Add step-by-step visualization with tool calls and Bob's analysis
- [ ] Test complete flow (under 90 seconds)
- [ ] Document Bob's contribution to planning and building

---

## Next Steps

Once approved, switch to Code mode to implement the solution following this plan.