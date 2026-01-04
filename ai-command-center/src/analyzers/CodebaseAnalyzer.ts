import * as fs from 'fs';
import * as path from 'path';
import * as chokidar from 'chokidar';

export interface CodebaseStats {
  totalFiles: number;
  totalLines: number;
  filesByLanguage: Record<string, number>;
  linesByLanguage: Record<string, number>;
  lastAnalyzed: Date;
  complexity: {
    average: number;
    max: number;
    files: { path: string; complexity: number }[];
  };
}

export class CodebaseAnalyzer {
  private workspaceRoot: string;
  private watcher: chokidar.FSWatcher | null = null;
  private stats: CodebaseStats;
  private updateCallback: ((stats: CodebaseStats) => void) | null = null;

  private readonly IGNORE_PATTERNS = [
    '**/node_modules/**',
    '**/.git/**',
    '**/dist/**',
    '**/build/**',
    '**/.venv/**',
    '**/venv/**',
    '**/__pycache__/**',
    '**/*.pyc',
    '**/coverage/**',
    '**/.next/**',
  ];

  private readonly LANGUAGE_EXTENSIONS: Record<string, string[]> = {
    TypeScript: ['.ts', '.tsx'],
    JavaScript: ['.js', '.jsx'],
    Python: ['.py'],
    CSS: ['.css', '.scss', '.sass', '.less'],
    HTML: ['.html', '.htm'],
    JSON: ['.json'],
    Markdown: ['.md'],
    YAML: ['.yml', '.yaml'],
  };

  constructor(workspaceRoot: string) {
    this.workspaceRoot = workspaceRoot;
    this.stats = this.getDefaultStats();
  }

  private getDefaultStats(): CodebaseStats {
    return {
      totalFiles: 0,
      totalLines: 0,
      filesByLanguage: {},
      linesByLanguage: {},
      lastAnalyzed: new Date(),
      complexity: {
        average: 0,
        max: 0,
        files: [],
      },
    };
  }

  public async startAnalysis(): Promise<CodebaseStats> {
    this.stats = this.getDefaultStats();
    await this.analyzeDirectory(this.workspaceRoot);
    this.stats.lastAnalyzed = new Date();
    return this.stats;
  }

  private async analyzeDirectory(dir: string): Promise<void> {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      // Check if should ignore
      if (this.shouldIgnore(fullPath)) {
        continue;
      }

      if (entry.isDirectory()) {
        await this.analyzeDirectory(fullPath);
      } else if (entry.isFile()) {
        await this.analyzeFile(fullPath);
      }
    }
  }

  private shouldIgnore(filePath: string): boolean {
    const relativePath = path.relative(this.workspaceRoot, filePath);
    return this.IGNORE_PATTERNS.some((pattern) => {
      const regex = new RegExp(
        pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*')
      );
      return regex.test(relativePath);
    });
  }

  private async analyzeFile(filePath: string): Promise<void> {
    const ext = path.extname(filePath);
    const language = this.getLanguageFromExtension(ext);

    if (!language) {
      return; // Skip unknown file types
    }

    try {
      const content = await fs.promises.readFile(filePath, 'utf-8');
      const lines = content.split('\n').length;

      // Update stats
      this.stats.totalFiles++;
      this.stats.totalLines += lines;

      this.stats.filesByLanguage[language] =
        (this.stats.filesByLanguage[language] || 0) + 1;
      this.stats.linesByLanguage[language] =
        (this.stats.linesByLanguage[language] || 0) + lines;

      // Calculate complexity for code files
      if (['TypeScript', 'JavaScript', 'Python'].includes(language)) {
        const complexity = this.calculateComplexity(content);
        this.stats.complexity.files.push({
          path: path.relative(this.workspaceRoot, filePath),
          complexity,
        });

        if (complexity > this.stats.complexity.max) {
          this.stats.complexity.max = complexity;
        }
      }
    } catch (error) {
      // Skip files that can't be read
      console.error(`Error analyzing file ${filePath}:`, error);
    }
  }

  private getLanguageFromExtension(ext: string): string | null {
    for (const [language, extensions] of Object.entries(
      this.LANGUAGE_EXTENSIONS
    )) {
      if (extensions.includes(ext)) {
        return language;
      }
    }
    return null;
  }

  private calculateComplexity(content: string): number {
    // Simple cyclomatic complexity calculation
    const keywords = [
      'if',
      'else',
      'for',
      'while',
      'case',
      'catch',
      '&&',
      '||',
      '?',
    ];
    let complexity = 1;

    for (const keyword of keywords) {
      // Escape special regex characters
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'g');
      const matches = content.match(regex);
      if (matches) {
        complexity += matches.length;
      }
    }

    return complexity;
  }

  public startWatching(): void {
    this.watcher = chokidar.watch(this.workspaceRoot, {
      ignored: this.IGNORE_PATTERNS,
      persistent: true,
      ignoreInitial: true,
    });

    this.watcher
      .on('add', () => this.handleFileChange())
      .on('change', () => this.handleFileChange())
      .on('unlink', () => this.handleFileChange());
  }

  public stopWatching(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
  }

  private async handleFileChange(): Promise<void> {
    // Debounce rapid changes
    setTimeout(async () => {
      await this.startAnalysis();
      if (this.updateCallback) {
        this.updateCallback(this.stats);
      }
    }, 1000);
  }

  public getStats(): CodebaseStats {
    if (this.stats.complexity.files.length > 0) {
      const total = this.stats.complexity.files.reduce(
        (sum, f) => sum + f.complexity,
        0
      );
      this.stats.complexity.average = total / this.stats.complexity.files.length;
    }
    return this.stats;
  }

  public onUpdate(callback: (stats: CodebaseStats) => void): void {
    this.updateCallback = callback;
  }
}
