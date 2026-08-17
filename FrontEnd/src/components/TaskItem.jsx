import React, { useState, useRef, useEffect } from 'react';

export const TaskItem = ({ task, onToggle, onUpdateTitle, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [isDeleting, setIsDeleting] = useState(false);
  const editInputRef = useRef(null);

  useEffect(() => {
    setEditTitle(task.title);
  }, [task.title]);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleToggle = () => {
    if (isEditing) return;
    onToggle(task.id, !task.is_completed);
  };

  const handleStartEdit = (e) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditTitle(task.title);
    setIsEditing(false);
  };

  const handleSaveEdit = async (e) => {
    if (e) e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) {
      handleCancelEdit();
      return;
    }
    if (trimmed !== task.title) {
      await onUpdateTitle(task.id, trimmed);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await onDelete(task.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      id={`task-item-${task.id}`}
      className={`task-item fade-in ${task.is_completed ? 'is-completed' : ''}`}
    >
      <div className="task-item-main">
        <button
          id={`toggle-task-${task.id}`}
          className={`task-checkbox-btn ${task.is_completed ? 'checked' : ''}`}
          onClick={handleToggle}
          title={task.is_completed ? 'Mark as incomplete' : 'Mark as completed'}
          aria-label={task.is_completed ? 'Mark as incomplete' : 'Mark as completed'}
        >
          {task.is_completed && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          )}
        </button>

        {isEditing ? (
          <form className="task-edit-form" onSubmit={handleSaveEdit}>
            <input
              ref={editInputRef}
              type="text"
              className="task-edit-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleSaveEdit}
            />
            <div className="task-edit-actions">
              <button type="submit" className="btn-edit-save">
                Save
              </button>
              <button type="button" className="btn-edit-cancel" onMouseDown={handleCancelEdit}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <span
            className={`task-title ${task.is_completed ? 'completed' : ''}`}
            onClick={handleToggle}
            onDoubleClick={handleStartEdit}
            title="Click to toggle, double-click to edit"
          >
            {task.title}
          </span>
        )}
      </div>

      {!isEditing && (
        <div className="task-actions">
          <button
            id={`edit-task-${task.id}`}
            className="task-action-btn"
            onClick={handleStartEdit}
            title="Edit task"
            aria-label="Edit task"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>

          <button
            id={`delete-task-${task.id}`}
            className="task-action-btn btn-delete"
            onClick={handleDelete}
            disabled={isDeleting}
            title="Delete task"
            aria-label="Delete task"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
