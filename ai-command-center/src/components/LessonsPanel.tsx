import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Lesson {
  id: string;
  timestamp: Date;
  category: string;
  title: string;
  description: string;
  context: string;
  impact: 'high' | 'medium' | 'low';
  tags: string[];
}

export const LessonsPanel: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [isAddingLesson, setIsAddingLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({
    category: '',
    title: '',
    description: '',
    context: '',
    impact: 'medium' as 'high' | 'medium' | 'low',
    tags: [] as string[],
  });

  useEffect(() => {
    loadLessons();
  }, []);

  const loadLessons = async () => {
    if (window.api) {
      try {
        const data = await window.api.getLessonsLearned();
        setLessons(data || []);
      } catch (error) {
        console.error('Error loading lessons:', error);
      }
    }
  };

  const handleSaveLesson = async () => {
    if (!newLesson.title || !newLesson.description) {
      return;
    }

    if (window.api) {
      await window.api.saveLesson(newLesson);
      await loadLessons();
      setIsAddingLesson(false);
      setNewLesson({
        category: '',
        title: '',
        description: '',
        context: '',
        impact: 'medium',
        tags: [],
      });
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high':
        return '#ef4444';
      case 'medium':
        return '#f59e0b';
      case 'low':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="lessons-panel glass">
      <div className="panel-header">
        <h3>Lessons Learned</h3>
        <motion.button
          className="add-button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAddingLesson(!isAddingLesson)}
        >
          {isAddingLesson ? '✕ Cancel' : '+ Add Lesson'}
        </motion.button>
      </div>

      <AnimatePresence>
        {isAddingLesson && (
          <motion.div
            className="add-lesson-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <input
              type="text"
              placeholder="Category (e.g., Development, Testing)"
              value={newLesson.category}
              onChange={(e) =>
                setNewLesson({ ...newLesson, category: e.target.value })
              }
              className="form-input"
            />
            <input
              type="text"
              placeholder="Title"
              value={newLesson.title}
              onChange={(e) =>
                setNewLesson({ ...newLesson, title: e.target.value })
              }
              className="form-input"
            />
            <textarea
              placeholder="Description"
              value={newLesson.description}
              onChange={(e) =>
                setNewLesson({ ...newLesson, description: e.target.value })
              }
              className="form-textarea"
              rows={3}
            />
            <textarea
              placeholder="Context (optional)"
              value={newLesson.context}
              onChange={(e) =>
                setNewLesson({ ...newLesson, context: e.target.value })
              }
              className="form-textarea"
              rows={2}
            />
            <select
              value={newLesson.impact}
              onChange={(e) =>
                setNewLesson({
                  ...newLesson,
                  impact: e.target.value as 'high' | 'medium' | 'low',
                })
              }
              className="form-select"
            >
              <option value="low">Low Impact</option>
              <option value="medium">Medium Impact</option>
              <option value="high">High Impact</option>
            </select>
            <motion.button
              className="save-button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSaveLesson}
            >
              Save Lesson
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lessons-list">
        {lessons.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <p>No lessons learned yet</p>
            <p className="hint">Add your first lesson to start building knowledge</p>
          </div>
        ) : (
          lessons.map((lesson, index) => (
            <motion.div
              key={lesson.id}
              className="lesson-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="lesson-header">
                <div className="lesson-category">{lesson.category}</div>
                <div
                  className="lesson-impact"
                  style={{ backgroundColor: getImpactColor(lesson.impact) }}
                >
                  {lesson.impact}
                </div>
              </div>
              <h4 className="lesson-title">{lesson.title}</h4>
              <p className="lesson-description">{lesson.description}</p>
              {lesson.context && (
                <p className="lesson-context">Context: {lesson.context}</p>
              )}
              {lesson.tags && lesson.tags.length > 0 && (
                <div className="lesson-tags">
                  {lesson.tags.map((tag, i) => (
                    <span key={i} className="lesson-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="lesson-timestamp">
                {new Date(lesson.timestamp).toLocaleString()}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
