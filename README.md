# LegacySense i

**IBM i MSGW First Responder - Powered by IBM Bob**

## The Problem

When an IBM i job enters MSGW (Message Wait) state, operations grind to a halt. Diagnosing the root cause is a time-consuming, expertise-intensive process:

- Navigate through multiple 5250 screens (WRKACTJOB, DSPJOBLOG, DSPJOB)
- Interpret cryptic error messages and codes
- Manually trace through call stacks
- Search for and review source code
- Identify the root cause through trial and error

**Manual investigation time: 20-40 minutes per incident**

For organizations running critical business operations on IBM i, these delays compound quickly. A single MSGW issue can cascade into order processing delays, inventory discrepancies, and frustrated customers.

## The Solution

LegacySense i demonstrates how **IBM Bob acts as an intelligent investigation agent** that automates the entire MSGW diagnosis workflow.

**Investigation time with Bob: Under 60 seconds**

### How It Works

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

**Bob decides, reasons, and solves:**
- Bob determines which MCP tools to call and in what order
- Bob interprets the data returned by each tool
- Bob performs root cause analysis across multiple data sources
- Bob suggests concrete RPG code fixes with compile steps

**MCP tools provide data only:**
- No reasoning or analysis
- Simulate IBM i system commands (WRKACTJOB, DSPJOBLOG, etc.)
- Return structured data for Bob to analyze
- In production, would connect to real IBM i systems

This clear separation ensures Bob remains the central intelligence, while tools act as data providers.

## Demo Scenario

This proof-of-concept demonstrates Bob investigating a real-world RPG coding error:

**Situation**: Order processing job `ORDPRC/QUSER/123456` stuck in MSGW

**Error**: CPF5027 - Record lock not obtained for file ORDMAST

**Root Cause**: Missing `UNLOCK` operation after failed `CHAIN` in program ORDUPD

**The Bug Pattern**: 
When a `CHAIN` operation fails in RPG, the record lock is NOT automatically released. If the program retries the `CHAIN` in a loop, it deadlocks waiting for a lock it itself holds. This is a common pattern error in legacy RPG code.

**Bob's Investigation Flow**:
1. Finds job in MSGW state
2. Retrieves and analyzes joblog (identifies CPF5027)
3. Examines call stack (pinpoints ORDUPD at line 145)
4. Reviews RPG source code
5. Identifies missing UNLOCK statement
6. Suggests fix with compile steps

**The Fix**:
```rpg
CHAIN (OrderNum) ORDMAST;
IF NOT %FOUND(ORDMAST);
  UNLOCK ORDMAST;  // <-- ADD THIS LINE
  // handle not found scenario
ENDIF;
```

## Why This Matters

**Time Savings**: 95%+ reduction in investigation time (40 minutes → 60 seconds)

**Reduced Expertise Dependency**: Junior developers can resolve issues that previously required senior IBM i specialists

**Real-World Impact**:
- Faster incident resolution means less downtime
- Operations teams can handle more incidents with fewer resources
- Knowledge is captured in Bob's reasoning, not locked in experts' heads
- Consistent diagnosis quality regardless of who's on call

For organizations with limited IBM i expertise or facing a skills gap as experienced developers retire, LegacySense i demonstrates how AI agents can preserve and democratize critical system knowledge.

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# For development with auto-reload
npm run dev
```

Then open http://localhost:3000 in your browser.

## Architecture

- **Bob Agent** (`bob-agent/investigator.js`): Investigation logic and reasoning engine
- **MCP Tools** (`mcp-tools/`): Mock tools that provide data (jobs, joblog, callstack, source)
- **Mock Data** (`mock-data/`): Realistic IBM i data for demo purposes
- **Web UI** (`public/`): Visual demonstration of Bob's investigation process

## How Bob Helped Build This

This project was planned and built with IBM Bob's assistance. See:
- `PLAN.md` - Full implementation plan created with Bob
- `bob_sessions/` - Exported Bob conversation sessions showing the development process

## Note

This is a proof-of-concept using mock data only. No real IBM i connection is required or used. In production, MCP tools would connect to real IBM i systems via ODBC, SSH, or IBM i APIs.