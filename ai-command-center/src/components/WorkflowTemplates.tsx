import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  steps: string[];
  estimatedDuration: number;
  tags: string[];
}

const DEFAULT_TEMPLATES: WorkflowTemplate[] = [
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
  {
    id: 'code-review',
    name: 'Code Review',
    description: 'Systematic code review process',
    steps: [
      'Read the code changes',
      'Check for security issues',
      'Verify test coverage',
      'Review error handling',
      'Check documentation',
      'Provide constructive feedback',
    ],
    estimatedDuration: 30,
    tags: ['review', 'quality'],
  },
];

export const WorkflowTemplates: React.FC = () => {
  const [templates] = useState<WorkflowTemplate[]>(DEFAULT_TEMPLATES);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(
    null
  );

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <div className="workflow-templates glass">
      <div className="panel-header">
        <h3>Workflow Templates</h3>
        <div className="template-count">{templates.length} templates</div>
      </div>

      <div className="templates-grid">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            className={`template-card ${
              selectedTemplate?.id === template.id ? 'selected' : ''
            }`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedTemplate(template)}
          >
            <div className="template-header">
              <h4>{template.name}</h4>
              <span className="template-duration">
                ⏱️ {formatDuration(template.estimatedDuration)}
              </span>
            </div>
            <p className="template-description">{template.description}</p>
            <div className="template-tags">
              {template.tags.map((tag, i) => (
                <span key={i} className="template-tag">
                  {tag}
                </span>
              ))}
            </div>
            <div className="template-steps-preview">
              {template.steps.length} steps
            </div>
          </motion.div>
        ))}
      </div>

      {selectedTemplate && (
        <motion.div
          className="template-detail"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="detail-header">
            <h4>{selectedTemplate.name}</h4>
            <button
              className="close-button"
              onClick={() => setSelectedTemplate(null)}
            >
              ✕
            </button>
          </div>

          <p className="detail-description">{selectedTemplate.description}</p>

          <div className="detail-meta">
            <span className="meta-item">
              ⏱️ Est. Duration: {formatDuration(selectedTemplate.estimatedDuration)}
            </span>
            <span className="meta-item">
              📝 {selectedTemplate.steps.length} Steps
            </span>
          </div>

          <div className="steps-list">
            <h5>Workflow Steps:</h5>
            {selectedTemplate.steps.map((step, index) => (
              <motion.div
                key={index}
                className="step-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <span className="step-number">{index + 1}</span>
                <span className="step-text">{step}</span>
              </motion.div>
            ))}
          </div>

          <div className="template-actions">
            <motion.button
              className="action-button primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                console.log('Copy workflow to clipboard');
                navigator.clipboard.writeText(
                  selectedTemplate.steps.join('\n')
                );
              }}
            >
              📋 Copy Workflow
            </motion.button>
            <motion.button
              className="action-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                console.log('Export template');
              }}
            >
              💾 Export Template
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
