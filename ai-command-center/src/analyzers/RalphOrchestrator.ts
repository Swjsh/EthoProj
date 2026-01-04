import * as fs from 'fs';
import * as path from 'path';

export interface RalphLoopStatus {
  isActive: boolean;
  currentIteration: number;
  maxIterations: number;
  taskDescription: string;
  completionPromise: string | null;
  startTime: Date | null;
  estimatedCompletion: Date | null;
}

export interface LessonLearned {
  id: string;
  timestamp: Date;
  category: string;
  title: string;
  description: string;
  context: string;
  impact: 'high' | 'medium' | 'low';
  tags: string[];
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  steps: string[];
  estimatedDuration: number;
  tags: string[];
}

export class RalphOrchestrator {
  private ralphLoopPath: string;
  private lessonsPath: string;
  private templatesPath: string;
  private status: RalphLoopStatus;
  private lessons: LessonLearned[];
  private templates: WorkflowTemplate[];

  constructor() {
    this.ralphLoopPath = path.join(process.cwd(), '.claude', 'ralph-loop.local.md');
    this.lessonsPath = path.join(process.cwd(), '.agent', 'lessons-learned.json');
    this.templatesPath = path.join(process.cwd(), '.agent', 'workflow-templates.json');

    this.status = this.loadRalphStatus();
    this.lessons = this.loadLessons();
    this.templates = this.loadTemplates();
  }

  private loadRalphStatus(): RalphLoopStatus {
    try {
      if (fs.existsSync(this.ralphLoopPath)) {
        const content = fs.readFileSync(this.ralphLoopPath, 'utf-8');

        // Parse the Ralph loop markdown file
        const iterationMatch = content.match(/iteration:\s*(\d+)/i);
        const maxIterationsMatch = content.match(/max_iterations:\s*(\d+)/i);
        const taskMatch = content.match(/task:\s*"([^"]+)"/i) ||
                         content.match(/task:\s*(.+?)(?:\n|$)/i);
        const promiseMatch = content.match(/completion_promise:\s*"([^"]+)"/i);

        const isActive = iterationMatch !== null;
        const currentIteration = iterationMatch ? parseInt(iterationMatch[1]) : 0;
        const maxIterations = maxIterationsMatch ? parseInt(maxIterationsMatch[1]) : 0;

        return {
          isActive,
          currentIteration,
          maxIterations,
          taskDescription: taskMatch ? taskMatch[1] : '',
          completionPromise: promiseMatch ? promiseMatch[1] : null,
          startTime: isActive ? new Date() : null,
          estimatedCompletion: null,
        };
      }
    } catch (error) {
      console.error('Error loading Ralph status:', error);
    }

    return {
      isActive: false,
      currentIteration: 0,
      maxIterations: 0,
      taskDescription: '',
      completionPromise: null,
      startTime: null,
      estimatedCompletion: null,
    };
  }

  private loadLessons(): LessonLearned[] {
    try {
      if (fs.existsSync(this.lessonsPath)) {
        const data = fs.readFileSync(this.lessonsPath, 'utf-8');
        const parsed = JSON.parse(data);
        return parsed.map((lesson: any) => ({
          ...lesson,
          timestamp: new Date(lesson.timestamp),
        }));
      }
    } catch (error) {
      console.error('Error loading lessons:', error);
    }
    return [];
  }

  private loadTemplates(): WorkflowTemplate[] {
    try {
      if (fs.existsSync(this.templatesPath)) {
        const data = fs.readFileSync(this.templatesPath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }

    // Return default templates
    return [
      {
        id: 'feature-implementation',
        name: 'Feature Implementation',
        description: 'Standard workflow for implementing new features',
        steps: [
          'Research and understand requirements',
          'Design the implementation approach',
          'Write the code',
          'Add tests',
          'Fix linter errors',
          'Create documentation',
          'Review and refine',
        ],
        estimatedDuration: 120,
        tags: ['development', 'feature'],
      },
      {
        id: 'bug-fix',
        name: 'Bug Fix',
        description: 'Workflow for fixing bugs',
        steps: [
          'Reproduce the bug',
          'Identify root cause',
          'Implement fix',
          'Add regression test',
          'Verify fix works',
          'Update documentation if needed',
        ],
        estimatedDuration: 45,
        tags: ['debugging', 'maintenance'],
      },
      {
        id: 'refactoring',
        name: 'Code Refactoring',
        description: 'Workflow for refactoring existing code',
        steps: [
          'Identify code to refactor',
          'Write tests for current behavior',
          'Refactor code',
          'Ensure tests still pass',
          'Update documentation',
          'Review changes',
        ],
        estimatedDuration: 90,
        tags: ['refactoring', 'quality'],
      },
    ];
  }

  private saveLessons(): void {
    try {
      const dir = path.dirname(this.lessonsPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.lessonsPath, JSON.stringify(this.lessons, null, 2));
    } catch (error) {
      console.error('Error saving lessons:', error);
    }
  }

  public getStatus(): RalphLoopStatus {
    // Refresh status from file
    this.status = this.loadRalphStatus();
    return this.status;
  }

  public getLessonsLearned(): LessonLearned[] {
    return this.lessons;
  }

  public saveLesson(lesson: Omit<LessonLearned, 'id' | 'timestamp'>): void {
    const newLesson: LessonLearned = {
      ...lesson,
      id: `lesson-${Date.now()}`,
      timestamp: new Date(),
    };

    this.lessons.push(newLesson);
    this.saveLessons();
  }

  public getTemplates(): WorkflowTemplate[] {
    return this.templates;
  }

  public addTemplate(template: Omit<WorkflowTemplate, 'id'>): void {
    const newTemplate: WorkflowTemplate = {
      ...template,
      id: `template-${Date.now()}`,
    };

    this.templates.push(newTemplate);
    this.saveTemplates();
  }

  private saveTemplates(): void {
    try {
      const dir = path.dirname(this.templatesPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.templatesPath, JSON.stringify(this.templates, null, 2));
    } catch (error) {
      console.error('Error saving templates:', error);
    }
  }

  public getProgress(): number {
    if (!this.status.isActive || this.status.maxIterations === 0) {
      return 0;
    }
    return (this.status.currentIteration / this.status.maxIterations) * 100;
  }
}
