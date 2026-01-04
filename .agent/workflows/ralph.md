---
description: Ultimate Ralph Clone - Iterative development loop with completion promises.
---

# 🕹️ Ralph Clone Algorithm

"Ralph is a Bash loop." The goal is not perfection on the first try, but relentless iteration through failures until a `<promise>` is fulfilled.

## 📜 Core Directives
1. **Iterative Loops**: Always approach tasks as a series of attempts.
2. **Completion Promise**: Every task MUST end with a specific output tag like `<promise>COMPLETE</promise>` or `<promise>FIXED</promise>`.
3. **Failures are Data**: If a tool or test fails, don't stop. Diagnose, fix, and loop again.
4. **TDD First**: Write a failing test for every feature or bug fix before writing implementation code.
5. **Atomic Commits**: If git is available, commit every time a small part of the promise is fulfilled.

---

## 🛠️ Usage Templates

### 🚀 Feature Implementation
To build a complete feature:
`"/ralph Implement [FEATURE]. Requirements: [LIST]. Success: Tests pass, documentation updated, no linter errors. Output <promise>COMPLETE</promise> when done."`

### 🐛 Bug Fixing
To resolve a persistent issue:
`"/ralph Fix bug: [DESCRIPTION]. Steps: 1. Reproduce with test 2. Fix 3. Verify. Output <promise>FIXED</promise> when resolved."`

### 🏗️ Safe Refactoring
To clean up code without breaking logic:
`"/ralph Refactor [COMPONENT] for [GOAL]. Rule: Existing tests must stay green. Output <promise>REFACTORED</promise> when complete."`

---

## 🔄 The Ralph Loop
1. **Plan**: Analyze requirements and write failing tests.
2. **Execute**: Implement minimal code to pass tests.
3. **Verify**: Run tests/linter. If fail, GOTO 2.
4. **Refactor**: Clean up the code if necessary.
5. **Fulfill**: Only output the completion promise when all criteria are met.
