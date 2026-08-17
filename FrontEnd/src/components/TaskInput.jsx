import React, { useState } from 'react';

export const TaskInput = ({ onAddTask, disabled }) => {
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || isSubmitting || disabled) return;

    try {
      setIsSubmitting(true);
      await onAddTask(trimmedTitle);
      setTitle('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="task-input-form" onSubmit={handleSubmit}>
      <input
        id="new-task-input"
        type="text"
        className="task-input-field"
        placeholder="What needs to be done?"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={disabled || isSubmitting}
        autoFocus
      />
      <button
        id="add-task-button"
        type="submit"
        className="task-input-submit-btn"
        disabled={!title.trim() || disabled || isSubmitting}
        title="Add task"
        aria-label="Add task"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>
    </form>
  );
};
