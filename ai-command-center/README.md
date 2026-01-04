# AI Command Center Desktop Widget

An Electron-based desktop widget providing real-time codebase analytics, LLM token usage tracking, and Ralph Loop orchestration for AI-powered development workflows.

## Features

### 🎯 Core Capabilities

1. **Real-time Codebase Analysis**
   - Automatic file and line counting across languages
   - Cyclomatic complexity analysis
   - Live monitoring with file watchers
   - Language distribution visualization

2. **LLM Token Usage Tracking**
   - Visual gauges showing current token consumption
   - 7-day trend visualization
   - Efficiency metrics and insights
   - Export functionality (JSON, CSV)

3. **Ralph Loop Orchestration**
   - Real-time Ralph loop status monitoring
   - Progress tracking with iteration count
   - Completion promise display
   - Workflow templates library

4. **Lessons Learned System**
   - Categorized knowledge capture
   - Impact-based organization
   - Searchable lesson library
   - Context preservation

5. **Workflow Templates**
   - Pre-built templates for common tasks
   - Feature implementation workflows
   - Bug fix procedures
   - Refactoring guidelines
   - Code review checklists

6. **Code Quality Dashboard**
   - Complexity metrics by file
   - Language distribution charts
   - Quality trends over time
   - Actionable insights

### 🎨 Design Philosophy

Inspired by:
- **Spline Community**: Minimalist, clean aesthetic with glass morphism effects
- **21st.dev**: Modern developer-focused UI patterns with contextual interaction

## Installation

```bash
# Clone the repository
cd ai-command-center

# Install dependencies
npm install

# Build the application
npm run build

# Run in development mode
npm run dev

# Package for distribution
npm run package
```

## Usage

### Running the Widget

```bash
# Start the widget
npm start
```

The widget will appear in the top-right corner of your screen and adds an icon to the system tray.

### Navigation

- **Overview Tab**: Token usage gauges and codebase snapshot
- **Ralph Tab**: Ralph Loop orchestration and status
- **Quality Tab**: Code quality metrics and complexity analysis
- **Lessons Tab**: Lessons learned knowledge base
- **Templates Tab**: Workflow templates library

### Tray Integration

Right-click the tray icon to:
- Show/hide the Command Center
- Trigger manual codebase analysis
- Export metrics
- Quit the application

### Exporting Metrics

Click the "Export" button in the header to save metrics to:
- JSON format for programmatic access
- CSV format for spreadsheet analysis

Files are saved to `./exports/` directory.

## Architecture

### Project Structure

```
ai-command-center/
├── src/
│   ├── main.ts                 # Electron main process
│   ├── preload.ts             # Secure IPC bridge
│   ├── analyzers/
│   │   ├── CodebaseAnalyzer.ts    # Real-time codebase scanning
│   │   ├── MetricsCollector.ts    # LLM token tracking
│   │   └── RalphOrchestrator.ts   # Ralph loop integration
│   ├── components/
│   │   ├── TokenGauge.tsx         # Token usage visualization
│   │   ├── TrendGraph.tsx         # 7-day trend charts
│   │   ├── RalphPanel.tsx         # Ralph status display
│   │   ├── CodeQualityDashboard.tsx
│   │   ├── LessonsPanel.tsx
│   │   └── WorkflowTemplates.tsx
│   └── renderer/
│       ├── App.tsx                # Main React application
│       ├── index.tsx              # Renderer entry point
│       └── styles.css             # Spline-inspired styles
├── assets/
│   └── icons/                     # Application icons
├── dist/                          # Compiled output
├── exports/                       # Exported metrics
├── package.json
├── tsconfig.json
└── webpack.config.js
```

### Key Technologies

- **Electron**: Desktop application framework
- **React**: UI component library
- **TypeScript**: Type-safe development
- **Framer Motion**: Animation library
- **Recharts**: Data visualization
- **Chokidar**: File system monitoring
- **Webpack**: Module bundler

### Data Storage

- Metrics: `.agent/metrics.json`
- Lessons: `.agent/lessons-learned.json`
- Templates: `.agent/workflow-templates.json`
- Ralph Status: `.claude/ralph-loop.local.md`

## Integration with AntiGravity Workspace

The AI Command Center integrates with the AntiGravity workspace by:

1. Monitoring the `.claude/` directory for Ralph loop state
2. Reading conversation logs for token usage
3. Analyzing codebase in real-time
4. Providing contextual insights

## Development

### Building

```bash
# Build main process only
npm run build:main

# Build renderer process only
npm run build:renderer

# Build everything
npm run build
```

### Testing

```bash
# Run tests
npm test

# Run linter
npm run lint
```

### Architecture Decisions

1. **Separation of Concerns**: Main process handles system integration, renderer handles UI
2. **IPC Security**: Context isolation with explicit IPC channels via preload script
3. **Real-time Updates**: File watchers and polling for live data
4. **Glass Morphism**: Modern UI aesthetic inspired by Spline and 21st.dev
5. **Modular Components**: Each feature in its own component for maintainability

## Performance Considerations

- File watching excludes `node_modules`, `dist`, `.git`, etc.
- Metrics polling every 30 seconds to avoid overhead
- Complexity analysis only for code files (TS, JS, Python)
- 7-day data retention to limit memory usage
- Debounced file change handlers (1 second)

## Customization

### Adding New Workflow Templates

Edit `.agent/workflow-templates.json`:

```json
{
  "id": "custom-workflow",
  "name": "My Custom Workflow",
  "description": "Description here",
  "steps": ["Step 1", "Step 2", "Step 3"],
  "estimatedDuration": 60,
  "tags": ["custom", "workflow"]
}
```

### Adjusting Token Thresholds

Modify token warning thresholds in `src/components/TokenGauge.tsx`:

```typescript
const getColor = (pct: number) => {
  if (pct < 50) return '#10b981';  // Green
  if (pct < 75) return '#f59e0b';  // Orange
  return '#ef4444';                 // Red
};
```

## Troubleshooting

### Widget Doesn't Appear

- Check if Electron is properly installed: `npm list electron`
- Verify build completed: `npm run build`
- Check console for errors: `npm start`

### No Metrics Data

- Ensure `.agent/` directory exists
- Check file permissions
- Verify Claude Code is generating metrics

### Tray Icon Missing

- Windows: Check system tray overflow
- macOS: Check menu bar settings
- Linux: Verify tray support in desktop environment

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Run linter: `npm run lint`
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Credits

- Design inspired by Spline Community and 21st.dev
- Built for the EthoScan project
- Powered by Electron, React, and TypeScript

## Roadmap

- [ ] Integration with GitHub Actions for CI/CD metrics
- [ ] Multi-workspace support
- [ ] Custom theme editor
- [ ] Plugin system for extensibility
- [ ] AI-powered code suggestions based on lessons learned
- [ ] Team collaboration features
- [ ] Cloud sync for metrics and lessons
- [ ] Mobile companion app

---

**AI Command Center** - Empowering developers with real-time insights and intelligent workflow orchestration.
