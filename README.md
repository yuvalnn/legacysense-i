# LegacySense i

IBM i MSGW First Responder Demo - Powered by IBM Bob

## Overview

LegacySense i demonstrates how IBM Bob acts as an intelligent investigation agent that uses MCP-style mock tools to diagnose IBM i MSGW (Message Wait) situations.

**Key Concept**: User → Bob → MCP Tools → Bob's Reasoning → Solution

## Value Proposition

- **Without Bob**: 20-40 minutes of manual investigation
- **With Bob**: Under 60 seconds
- **Time Saved**: 95%+ reduction in investigation time

## Demo Scenario

This POC demonstrates Bob investigating an order processing job stuck in MSGW due to a missing UNLOCK after a failed CHAIN operation - a common RPG coding pattern error.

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

- **Bob Agent**: Investigation logic and reasoning
- **MCP Tools**: Mock tools that provide data (jobs, joblog, callstack, source)
- **Mock Data**: Realistic IBM i data for demo purposes
- **Web UI**: Visual demonstration of Bob's investigation process

## How Bob Helped Build This

This project was planned and built with IBM Bob's assistance. See `docs/bob-contribution.md` for details on how Bob contributed to the architecture, design decisions, and implementation.

## Note

This is a proof-of-concept using mock data only. No real IBM i connection is required or used.