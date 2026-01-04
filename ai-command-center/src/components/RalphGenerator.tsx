import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RalphPromptConfig {
  goal: string;
  requirements: string[];
  successCriteria: string[];
  maxIterations: number;
  completionPromise: string;
  model: 'sonnet' | 'opus' | 'haiku';
  additionalContext?: string;
}

export const RalphGenerator: React.FC = () => {
  const [config, setConfig] = useState<RalphPromptConfig>({
    goal: '',
    requirements: [''],
    successCriteria: [''],
    maxIterations: 30,
    completionPromise: 'COMPLETE',
    model: 'sonnet',
    additionalContext: '',
  });

  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [showHelp, setShowHelp] = useState(false);
  const [copied, setCopied] = useState(false);

  const addRequirement = () => {
    setConfig({
      ...config,
      requirements: [...config.requirements, ''],
    });
  };

  const addSuccessCriterion = () => {
    setConfig({
      ...config,
      successCriteria: [...config.successCriteria, ''],
    });
  };

  const updateRequirement = (index: number, value: string) => {
    const newReqs = [...config.requirements];
    newReqs[index] = value;
    setConfig({ ...config, requirements: newReqs });
  };

  const updateSuccessCriterion = (index: number, value: string) => {
    const newCriteria = [...config.successCriteria];
    newCriteria[index] = value;
    setConfig({ ...config, successCriteria: newCriteria });
  };

  const removeRequirement = (index: number) => {
    setConfig({
      ...config,
      requirements: config.requirements.filter((_, i) => i !== index),
    });
  };

  const removeSuccessCriterion = (index: number) => {
    setConfig({
      ...config,
      successCriteria: config.successCriteria.filter((_, i) => i !== index),
    });
  };

  const generatePrompt = () => {
    const filteredReqs = config.requirements.filter(r => r.trim());
    const filteredCriteria = config.successCriteria.filter(c => c.trim());

    const requirementsText = filteredReqs.map((req, i) => `${i + 1}. ${req}`).join(' ');
    const successText = filteredCriteria.map((cr, i) => `${i + 1}. ${cr}`).join(', ');

    const prompt = `/ralph-wiggum:ralph-loop "${config.goal}. Requirements: ${requirementsText} Success criteria: ${successText} Output the completion token when done." --max-iterations ${config.maxIterations} --completion-promise "${config.completionPromise}"${config.model !== 'sonnet' ? ` --model ${config.model}` : ''}`;

    setGeneratedPrompt(prompt);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const estimatedTokens = () => {
    // Rough estimation based on prompt length
    const baseTokens = 500; // Base overhead
    const goalTokens = (config.goal.length / 4) * config.maxIterations;
    const reqTokens = config.requirements.join('').length / 4 * config.maxIterations * 0.5;
    return Math.round(baseTokens + goalTokens + reqTokens);
  };

  const estimatedCost = () => {
    const tokens = estimatedTokens();
    const costs = {
      haiku: 0.25 / 1_000_000,
      sonnet: 3 / 1_000_000,
      opus: 15 / 1_000_000,
    };
    return (tokens * costs[config.model]).toFixed(4);
  };

  return (
    <div className="ralph-generator glass">
      <div className="generator-header">
        <h3>Ralph Logic Generator</h3>
        <p className="subtitle">Create perfect Ralph Loop prompts with optimal efficiency</p>
        <motion.button
          className="help-button"
          onClick={() => setShowHelp(!showHelp)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {showHelp ? '✕ Close Help' : '❓ Need Help?'}
        </motion.button>
      </div>

      <AnimatePresence>
        {showHelp && (
          <motion.div
            className="help-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <h4>How to Use Ralph Generator</h4>
            <ol>
              <li><strong>Define Your Goal:</strong> What do you want to accomplish?</li>
              <li><strong>List Requirements:</strong> Break down specific features or tasks</li>
              <li><strong>Set Success Criteria:</strong> How will you know it's complete?</li>
              <li><strong>Adjust Settings:</strong> Iterations and model selection</li>
              <li><strong>Generate & Copy:</strong> Get your optimized Ralph prompt!</li>
            </ol>
            <div className="best-practices">
              <h5>Best Practices:</h5>
              <ul>
                <li>✓ Be specific and measurable in success criteria</li>
                <li>✓ Break complex tasks into numbered requirements</li>
                <li>✓ Use testable completion conditions</li>
                <li>✓ Start with Haiku for cost optimization</li>
                <li>✓ Set reasonable iteration limits (10-50)</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="generator-form">
        {/* Goal Input */}
        <div className="form-section">
          <label className="form-label">
            What do you want to accomplish? <span className="required">*</span>
          </label>
          <textarea
            className="form-textarea"
            placeholder="Example: Create a user authentication system with JWT tokens"
            value={config.goal}
            onChange={(e) => setConfig({ ...config, goal: e.target.value })}
            rows={3}
          />
        </div>

        {/* Requirements */}
        <div className="form-section">
          <label className="form-label">
            Requirements <span className="required">*</span>
            <button className="add-button" onClick={addRequirement}>+ Add</button>
          </label>
          {config.requirements.map((req, index) => (
            <div key={index} className="requirement-row">
              <span className="req-number">{index + 1}.</span>
              <input
                type="text"
                className="form-input"
                placeholder="Enter a specific requirement"
                value={req}
                onChange={(e) => updateRequirement(index, e.target.value)}
              />
              {config.requirements.length > 1 && (
                <button
                  className="remove-button"
                  onClick={() => removeRequirement(index)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Success Criteria */}
        <div className="form-section">
          <label className="form-label">
            Success Criteria <span className="required">*</span>
            <button className="add-button" onClick={addSuccessCriterion}>+ Add</button>
          </label>
          {config.successCriteria.map((criterion, index) => (
            <div key={index} className="requirement-row">
              <span className="req-number">{index + 1}.</span>
              <input
                type="text"
                className="form-input"
                placeholder="How will you know it's done?"
                value={criterion}
                onChange={(e) => updateSuccessCriterion(index, e.target.value)}
              />
              {config.successCriteria.length > 1 && (
                <button
                  className="remove-button"
                  onClick={() => removeSuccessCriterion(index)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Settings */}
        <div className="form-section settings-grid">
          <div className="setting-item">
            <label className="form-label">Max Iterations</label>
            <input
              type="number"
              className="form-input"
              value={config.maxIterations}
              onChange={(e) => setConfig({ ...config, maxIterations: parseInt(e.target.value) || 30 })}
              min="1"
              max="100"
            />
          </div>

          <div className="setting-item">
            <label className="form-label">Model</label>
            <select
              className="form-select"
              value={config.model}
              onChange={(e) => setConfig({ ...config, model: e.target.value as any })}
            >
              <option value="haiku">Haiku (Cheapest)</option>
              <option value="sonnet">Sonnet (Balanced)</option>
              <option value="opus">Opus (Most Capable)</option>
            </select>
          </div>

          <div className="setting-item">
            <label className="form-label">Completion Promise</label>
            <input
              type="text"
              className="form-input"
              value={config.completionPromise}
              onChange={(e) => setConfig({ ...config, completionPromise: e.target.value })}
              placeholder="COMPLETE"
            />
          </div>
        </div>

        {/* Cost Estimation */}
        <div className="cost-estimate">
          <div className="estimate-row">
            <span>Estimated Tokens:</span>
            <span className="estimate-value">{estimatedTokens().toLocaleString()}</span>
          </div>
          <div className="estimate-row">
            <span>Estimated Cost:</span>
            <span className="estimate-value">${estimatedCost()}</span>
          </div>
        </div>

        {/* Generate Button */}
        <motion.button
          className="generate-button"
          onClick={generatePrompt}
          disabled={!config.goal || config.requirements.filter(r => r).length === 0}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          🎯 Generate Ralph Prompt
        </motion.button>

        {/* Generated Prompt */}
        {generatedPrompt && (
          <motion.div
            className="generated-prompt"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="prompt-header">
              <h4>Your Optimized Ralph Prompt</h4>
              <motion.button
                className="copy-button"
                onClick={copyToClipboard}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </motion.button>
            </div>
            <div className="prompt-content">
              <code>{generatedPrompt}</code>
            </div>

            <div className="usage-instructions">
              <h5>How to Use:</h5>
              <ol>
                <li>Copy the prompt above</li>
                <li>Open your terminal or Claude Code interface</li>
                <li>Paste the prompt</li>
                <li>Monitor progress via <code>head -10 .claude/ralph-loop.local.md</code></li>
                <li>Wait for <code>&lt;promise&gt;{config.completionPromise}&lt;/promise&gt;</code></li>
              </ol>
            </div>

            <div className="warning-box">
              <strong>⚠️ Important:</strong> Always set <code>--max-iterations</code> as a safety net. The loop will continue until the completion promise is output or max iterations is reached.
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
