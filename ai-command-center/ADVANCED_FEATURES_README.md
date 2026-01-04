# AI Command Center - Advanced Features Guide

## 🚀 Quick Start

The AI Command Center now includes powerful LLM optimization features designed to maximize efficiency and minimize token usage.

### New Features Overview

1. **🦉 Owlex MCP** - Multi-LLM Consensus System
2. **🧪 TestSprite MCP** - Automated Bug Detection & Fixing
3. **📚 Context7 MCP** - Real-time Documentation
4. **💓 Heartbeat Monitor** - Continuous Code Quality
5. **📊 Efficiency Scorer** - Query Optimization
6. **🔔 Smart Notifications** - Proactive Suggestions
7. **🎯 Ralph Generator** - Perfect Prompt Creation

## Installation

### Prerequisites
```bash
# Node.js and npm already installed from base installation
# Python 3.10+ for Owlex
```

### Install MCP Servers

**Owlex (Multi-LLM System):**
```bash
uv tool install git+https://github.com/agentic-mcp-tools/owlex.git
```

**Context7 (Documentation):**
```bash
# No installation needed - uses npx
# Get API key from: https://context7.com
export CONTEXT7_API_KEY="your-api-key-here"
```

**TestSprite (Auto Testing):**
```bash
# Free tier available
# Sign up at: https://testsprite.com
# Configure in Command Center UI
```

### Configure MCP Servers

Add to `~/.mcp.json`:
```json
{
  "mcpServers": {
    "owlex": {
      "command": "owlex-server"
    },
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp", "--api-key", "YOUR_API_KEY"]
    }
  }
}
```

## Feature Walkthrough

### 1. Ralph Logic Generator

**Purpose:** Create optimized Ralph Loop prompts without wasting tokens

**How to Use:**
1. Click "Ralph Generator" tab
2. Fill in:
   - **Goal**: What you want to accomplish
   - **Requirements**: Numbered list of specific tasks
   - **Success Criteria**: How you'll know it's done
3. Choose model:
   - **Haiku** for cost efficiency
   - **Sonnet** for balance
   - **Opus** for complex tasks
4. Click "Generate Ralph Prompt"
5. Copy and paste into terminal

**Example:**
```
Goal: Create a user authentication system
Requirements:
1. JWT token generation
2. Login/logout endpoints
3. Password hashing with bcrypt
4. Email verification

Success Criteria:
1. All tests passing
2. No security vulnerabilities
3. API documentation complete
```

**Output:**
```bash
/ralph-wiggum:ralph-loop "Create a user authentication system. Requirements: 1. JWT token generation 2. Login/logout endpoints 3. Password hashing with bcrypt 4. Email verification Success criteria: All tests passing, No security vulnerabilities, API documentation complete. Output the completion token when done." --max-iterations 30 --completion-promise "COMPLETE" --model haiku
```

**Cost Estimation:**
- Shows estimated tokens
- Shows estimated cost
- Updates in real-time

### 2. Owlex Multi-LLM Queries

**Purpose:** Get consensus from multiple AI models for better decisions

**Use Cases:**
- Architecture decisions
- Code review
- Security analysis
- Performance optimization

**How It Works:**
1. Query sent to Codex, Gemini, OpenCode in parallel
2. Round 1: Each model responds independently
3. Round 2 (optional): Models see each other's answers and revise
4. Consensus generated from all responses

**Example Usage:**
```typescript
// In your code
const result = await mcpManager.councilAsk(
  "Should I use Redis or Memcached for session storage?",
  {
    claudeOpinion: "I'm leaning towards Redis for persistence",
    deliberate: true,  // Enable revision round
    critique: false
  }
);

// Result includes:
// - round1.codex
// - round1.gemini
// - round1.opencode
// - round2 (if deliberate=true)
// - consensus
```

**Agent Specializations:**
- **Codex**: Best for code review, bug detection
- **Gemini**: Best for large codebases (1M context)
- **OpenCode**: Best for alternative perspectives
- **Claude**: Best for implementation

### 3. Heartbeat Monitoring

**Purpose:** Continuous code quality and health monitoring

**What It Monitors:**
- Code complexity
- Security vulnerabilities
- Bug count
- Test coverage
- Performance metrics

**Automatic Actions:**
- Auto-fixes critical bugs via TestSprite
- Alerts on quality drop
- Security vulnerability notifications
- Complexity warnings

**Configuration:**
```typescript
// Default: Check every 5 minutes
heartbeatMonitor.setFrequency(5); // minutes

// View current status
const status = heartbeatMonitor.getCurrentStatus();
console.log(`Code Quality: ${status.codeQuality.score}/100`);
console.log(`Bugs: ${status.bugs.total} (${status.bugs.critical} critical)`);
```

**Score Breakdown:**
- 100: Perfect code quality
- 80-99: Good (minor issues)
- 60-79: Fair (needs attention)
- < 60: Poor (immediate action needed)

### 4. Efficiency Scoring

**Purpose:** Optimize your LLM usage for cost and speed

**Metrics Tracked:**
- **Token Efficiency** (35%): Tokens per task
- **Time Efficiency** (25%): Response time
- **Success Rate** (30%): Query success
- **Iteration Efficiency** (10%): Queries per completion

**View Your Score:**
```
Efficiency Dashboard Tab
├── Overall Score: 87/100
├── Trend: Improving ↗
└── Recommendations:
    • Consider using Haiku for simple queries
    • Enable prompt caching
    • Clear context window
```

**Optimization Suggestions:**
- Context window clearing
- Model selection
- Caching opportunities
- Prompt improvements

### 5. Smart Notifications

**Purpose:** Proactive optimization and alert system

**Notification Types:**

**Context Warnings:**
- 80% usage: "Consider clearing context"
- 90% usage: "Critical - clear context now!"

**Cache Opportunities:**
- "Repeated queries detected - enable caching"
- "Est. savings: 5,000 tokens"

**Security Alerts:**
- "3 vulnerabilities found - immediate action needed"
- Links to detailed report

**Quality Warnings:**
- "Code quality below 70 - review recommended"
- "10 high-complexity files detected"

**Notification Actions:**
- One-click context clearing
- Direct navigation to issues
- Documentation links
- Auto-fix triggers

### 6. Context7 Integration

**Purpose:** Always up-to-date documentation

**Features:**
- Real-time library documentation
- Version-specific examples
- Architecture-aware suggestions
- Code snippets

**Usage:**
```typescript
const docs = await mcpManager.queryContext7(
  'react',
  'How do I use useEffect hook?'
);
// Returns latest React documentation and examples
```

**Supported Libraries:**
- All major npm packages
- Popular frameworks
- Standard libraries
- Custom packages (with setup)

## Best Practices

### Token Optimization

**1. Use Right Model for Task**
```
Simple queries → Haiku ($0.25/M)
Code changes → Sonnet ($3/M)
Complex architecture → Opus ($15/M)
```

**2. Clear Context Regularly**
- At 160k tokens (80% of limit)
- Between major task switches
- Before starting new projects

**3. Enable Caching**
- For repeated queries
- For common patterns
- For documentation lookups

**4. Batch Similar Queries**
- Combine related questions
- Use Owlex for multi-perspective
- Reduce context switching

### Code Quality

**1. Monitor Heartbeat**
- Review daily quality scores
- Act on critical alerts
- Track improvement trends

**2. Auto-Fix Judiciously**
- Review auto-fixes before committing
- Test thoroughly
- Keep human oversight

**3. Security First**
- Address critical vulns immediately
- Regular security scans
- Follow OWASP guidelines

### Ralph Loop Usage

**1. Set Realistic Iterations**
- Simple: 10-20 iterations
- Medium: 20-40 iterations
- Complex: 40-100 iterations

**2. Clear Success Criteria**
```
Good: "All tests passing, coverage > 80%, no linter errors"
Bad: "Make it work well"
```

**3. Use Haiku First**
- Start with cheapest model
- Upgrade if needed
- Save costs on iterations

**4. Monitor Progress**
```bash
# Watch Ralph loop status
watch -n 5 head -10 .claude/ralph-loop.local.md
```

## Troubleshooting

### MCP Servers Not Connecting

**Check Status:**
```bash
# View MCP config
cat ~/.mcp.json

# Test Owlex
owlex-server --version

# Test Context7
npx @upstash/context7-mcp --help
```

**Common Issues:**
- API keys not set in environment
- MCP server not installed
- Permissions issues

**Solutions:**
1. Reinstall MCP server
2. Check environment variables
3. Verify `.mcp.json` syntax

### High Token Usage

**Diagnostics:**
1. Check Efficiency Dashboard
2. Review notification suggestions
3. Analyze query patterns

**Solutions:**
- Clear context window
- Use Haiku for simple tasks
- Enable prompt caching
- Batch related queries

### Heartbeat Not Running

**Check:**
```typescript
const status = heartbeatMonitor.getCurrentStatus();
if (!status) {
  heartbeatMonitor.start();
}
```

**Verify:**
- Heartbeat service started
- Workspace path correct
- Permissions to read/write `.agent/` directory

## Advanced Usage

### Custom Heartbeat Frequency

```typescript
// Check every minute for critical projects
heartbeatMonitor.setFrequency(1);

// Check every hour for stable projects
heartbeatMonitor.setFrequency(60);
```

### Efficiency Tracking

```typescript
// Record custom query
efficiencyScorer.recordQuery({
  query: "Implement feature X",
  tokensUsed: 5000,
  responseTime: 3000,
  success: true,
  iterations: 1,
  model: 'sonnet',
  taskCompleted: true
});

// Get stats
const stats = efficiencyScorer.getStats();
console.log(`Today's tokens: ${stats.todayTokens}`);
```

### Custom Notifications

```typescript
notificationService.on('notification', (notif) => {
  if (notif.category === 'security') {
    // Custom handler for security issues
    triggerSecurityReview(notif);
  }
});
```

## Cost Optimization Tips

### Model Selection Strategy

**Haiku ($0.25/M tokens):**
- Simple questions
- Code formatting
- Style checks
- Basic refactoring

**Sonnet ($3/M tokens):**
- Feature implementation
- Bug fixes
- Code reviews
- Documentation

**Opus ($15/M tokens):**
- Complex architecture
- Security analysis
- Performance optimization
- Critical decisions

### Caching Strategy

**Enable for:**
- Common documentation queries
- Repeated code patterns
- Standard workflows
- Template generation

**Savings:**
- Up to 90% on cached queries
- Faster response times
- Reduced latency

### Context Management

**Clear when:**
- Switching projects
- After major milestones
- Token usage > 160k
- Starting new task

**Benefits:**
- Reset token counter
- Faster responses
- Lower costs
- Better focus

## Integration Examples

### Full Workflow Example

```typescript
// 1. Generate Ralph prompt
const ralphPrompt = ralphGenerator.generate({
  goal: "Implement user auth",
  requirements: ["JWT", "Bcrypt", "Email verification"],
  successCriteria: ["Tests pass", "No vulns"],
  model: "haiku"
});

// 2. Start heartbeat monitoring
heartbeatMonitor.start();

// 3. Get multi-LLM consensus on approach
const consensus = await mcpManager.councilAsk(
  "Best auth architecture for this use case?",
  { deliberate: true }
);

// 4. Fetch latest documentation
const docs = await mcpManager.queryContext7(
  'jsonwebtoken',
  'How to implement JWT securely?'
);

// 5. Execute Ralph loop
// (Copy generated prompt to terminal)

// 6. Monitor efficiency
const score = efficiencyScorer.calculateEfficiencyScore('day');
if (score.overall < 70) {
  // Review suggestions
  const suggestions = efficiencyScorer.getSuggestions();
}

// 7. Auto-fix any bugs found
const heartbeat = heartbeatMonitor.getCurrentStatus();
if (heartbeat.bugs.critical > 0) {
  await mcpManager.runTestSpriteAnalysis({
    projectPath: process.cwd(),
    testScope: 'codebase'
  });
}
```

## Keyboard Shortcuts

- `Ctrl+R` - Open Ralph Generator
- `Ctrl+E` - View Efficiency Dashboard
- `Ctrl+N` - View Notifications
- `Ctrl+H` - View Heartbeat Status
- `Ctrl+Shift+C` - Clear Context (with confirmation)

## Support & Resources

- **GitHub Issues**: [Report bugs](https://github.com/your-repo/issues)
- **Documentation**: [Full docs](./docs/)
- **Examples**: [./examples/](./examples/)
- **Community**: [Discord](https://discord.gg/your-server)

## License

MIT - See LICENSE file

---

**Built with ❤️ for efficient LLM development**

<promise>ADVANCED_FEATURES_COMPLETE</promise>
