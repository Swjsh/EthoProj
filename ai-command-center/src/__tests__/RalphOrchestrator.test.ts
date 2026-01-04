import { RalphOrchestrator } from '../analyzers/RalphOrchestrator';

describe('RalphOrchestrator', () => {
  let orchestrator: RalphOrchestrator;

  beforeEach(() => {
    orchestrator = new RalphOrchestrator();
  });

  it('should initialize with inactive status', () => {
    const status = orchestrator.getStatus();
    expect(status.isActive).toBe(false);
    expect(status.currentIteration).toBe(0);
  });

  it('should calculate progress correctly', () => {
    const progress = orchestrator.getProgress();
    expect(progress).toBe(0);
  });

  it('should get default templates', () => {
    const templates = orchestrator.getTemplates();
    expect(templates.length).toBeGreaterThan(0);
    expect(templates[0]).toHaveProperty('name');
    expect(templates[0]).toHaveProperty('steps');
  });

  it('should save lessons correctly', () => {
    orchestrator.saveLesson({
      category: 'Testing',
      title: 'Test Lesson',
      description: 'This is a test lesson',
      context: 'Test context',
      impact: 'high',
      tags: ['test'],
    });

    const lessons = orchestrator.getLessonsLearned();
    const savedLesson = lessons.find(l => l.title === 'Test Lesson');
    expect(savedLesson).toBeDefined();
    expect(savedLesson?.category).toBe('Testing');
  });

  it('should add new templates', () => {
    const initialCount = orchestrator.getTemplates().length;

    orchestrator.addTemplate({
      name: 'Test Template',
      description: 'Test description',
      steps: ['Step 1', 'Step 2'],
      estimatedDuration: 30,
      tags: ['test'],
    });

    const templates = orchestrator.getTemplates();
    expect(templates.length).toBe(initialCount + 1);
  });
});
