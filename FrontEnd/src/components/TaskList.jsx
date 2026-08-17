import React from 'react';
import { TaskItem } from './TaskItem';

export const TaskList = ({ tasks, onToggle, onUpdateTitle, onDelete }) => {
  const activeTasks = tasks.filter((t) => !t.is_completed);
  const completedTasks = tasks.filter((t) => t.is_completed);

  return (
    <div className="task-list-container">
      {/* TODAY / ACTIVE SECTION */}
      <section className="tasks-section" aria-labelledby="today-heading">
        <div className="section-header">
          <h2 id="today-heading" className="section-title">Today</h2>
          <span className="section-count">{activeTasks.length}</span>
        </div>

        {activeTasks.length === 0 ? (
          <div className="empty-state fade-in">
            <div className="empty-state-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
                <line x1="9" y1="9" x2="9.01" y2="9"></line>
                <line x1="15" y1="9" x2="15.01" y2="9"></line>
              </svg>
            </div>
            <h3 className="empty-state-title">All caught up!</h3>
            <p className="empty-state-desc">You have no pending tasks for today. Add a new task above to stay productive.</p>
          </div>
        ) : (
          <div className="task-list">
            {activeTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggle}
                onUpdateTitle={onUpdateTitle}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* COMPLETED SECTION */}
      {completedTasks.length > 0 && (
        <section className="tasks-section" aria-labelledby="completed-heading">
          <div className="section-header">
            <h2 id="completed-heading" className="section-title">Completed</h2>
            <span className="section-count">{completedTasks.length}</span>
          </div>

          <div className="task-list">
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggle={onToggle}
                onUpdateTitle={onUpdateTitle}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
