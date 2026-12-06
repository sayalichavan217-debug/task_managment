import React, { useEffect } from 'react';
import { useBoard } from '../../context/BoardContext';
import { PRIORITIES, COLUMNS, getInitials } from '../../constants/data';
import { CheckCircle2, Clock, AlertTriangle, Layers, ArrowLeft, RefreshCw } from 'lucide-react';

export const AnalyticsView = () => {
  const {
    tasks,
    users,
    dashboardStats,
    fetchDashboardStats,
    activeProject,
    setActiveView
  } = useBoard();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const summary = dashboardStats?.summary;
  const total = summary ? summary.totalTasks : tasks.length;
  const completed = summary ? summary.completedTasks : tasks.filter((t) => t.columnId === 'done').length;
  const inProgress = summary ? summary.inProgressTasks : tasks.filter((t) => t.columnId === 'in_progress').length;
  const inReview = summary ? summary.inReviewTasks : tasks.filter((t) => t.columnId === 'in_review').length;
  const todo = summary ? summary.todoTasks : tasks.filter((t) => t.columnId === 'todo').length;
  const bugs = summary ? summary.totalBugs : tasks.filter((t) => t.issueType === 'bug').length;
  const unresolvedBugs = summary
    ? summary.unresolvedBugs
    : tasks.filter((t) => t.issueType === 'bug' && t.columnId !== 'done').length;

  const completionRate = summary
    ? summary.completionRate
    : total > 0
      ? Math.round((completed / total) * 100)
      : 0;

  const statusCounts = dashboardStats?.byStatus || {
    todo,
    in_progress: inProgress,
    in_review: inReview,
    done: completed
  };

  // Breakdown by Priority
  const priorityCounts = dashboardStats?.byPriority || {
    urgent: tasks.filter((t) => t.priority === 'urgent').length,
    high: tasks.filter((t) => t.priority === 'high').length,
    medium: tasks.filter((t) => t.priority === 'medium').length,
    low: tasks.filter((t) => t.priority === 'low').length
  };

  const workloadList =
    dashboardStats?.teamWorkload ||
    users.map((member) => {
      const memberTasks = tasks.filter(
        (t) =>
          t.assigneeId === member.id ||
          t.assignee === member.id ||
          t.assignee === member.name
      );
      const memberDone = memberTasks.filter((t) => t.columnId === 'done').length;
      return {
        id: member.id,
        name: member.name,
        email: member.email,
        role: member.role || 'Developer',
        color: member.color || '#3B82F6',
        totalAssigned: memberTasks.length,
        completedCount: memberDone,
        completionRate: memberTasks.length > 0 ? Math.round((memberDone / memberTasks.length) * 100) : 0
      };
    });

  return (
    <div className="analytics-dashboard-container">
      {/* Back button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          className="btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          onClick={() => setActiveView('board')}
        >
          <ArrowLeft size={14} />
          <span>Back to Task Board</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {activeProject?.name || 'All Projects'} · Live Dashboard API
          </span>
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            onClick={() => fetchDashboardStats()}
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {/* Top Stat Metrics */}
      <div className="analytics-stats-grid">
        <div className="stat-metric-card">
          <div className="stat-metric-header">
            <span>Sprint Completion</span>
            <CheckCircle2 size={16} color="#10B981" />
          </div>
          <div className="stat-metric-value">{completionRate}%</div>
          <div className="stat-metric-footer">{completed} of {total} issues done</div>
        </div>

        <div className="stat-metric-card">
          <div className="stat-metric-header">
            <span>Active In Progress</span>
            <Clock size={16} color="#3B82F6" />
          </div>
          <div className="stat-metric-value">{inProgress}</div>
          <div className="stat-metric-footer">{inReview} awaiting review</div>
        </div>

        <div className="stat-metric-card">
          <div className="stat-metric-header">
            <span>Open Bugs & Defects</span>
            <AlertTriangle size={16} color="#EF4444" />
          </div>
          <div className="stat-metric-value">{bugs}</div>
          <div className="stat-metric-footer">
            {unresolvedBugs} unresolved
          </div>
        </div>

        <div className="stat-metric-card">
          <div className="stat-metric-header">
            <span>Backlog / To Do</span>
            <Layers size={16} color="#6B7280" />
          </div>
          <div className="stat-metric-value">{todo}</div>
          <div className="stat-metric-footer">Queued for development</div>
        </div>
      </div>

      {/* Charts / Progress Rows */}
      <div className="analytics-charts-grid">
        {/* Status Distribution */}
        <div className="chart-panel-card">
          <h3 className="chart-panel-title">Column Distribution</h3>
          <div className="progress-bar-group">
            {COLUMNS.map((col) => {
              const count = statusCounts[col.id] ?? 0;
              const percent = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={col.id} className="progress-row-item">
                  <div className="progress-label-row">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: col.color
                        }}
                      />
                      {col.title}
                    </span>
                    <span>
                      {count} ({percent}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%`, backgroundColor: col.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="chart-panel-card">
          <h3 className="chart-panel-title">Priority Distribution</h3>
          <div className="progress-bar-group">
            {Object.keys(PRIORITIES).map((pKey) => {
              const config = PRIORITIES[pKey];
              const count = priorityCounts[pKey] ?? 0;
              const percent = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={pKey} className="progress-row-item">
                  <div className="progress-label-row">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: config.color
                        }}
                      />
                      {config.label}
                    </span>
                    <span>
                      {count} ({percent}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percent}%`, backgroundColor: config.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Team Member Workload */}
      <div className="chart-panel-card">
        <h3 className="chart-panel-title">Team Member Workload</h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px'
          }}
        >
          {workloadList.map((member) => (
            <div
              key={member.id}
              style={{
                padding: '12px 14px',
                backgroundColor: 'var(--bg-surface-secondary)',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  className="avatar-circle"
                  style={{ backgroundColor: member.color || '#3B82F6' }}
                >
                  {getInitials(member.name)}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontWeight: 600, fontSize: '13px' }}>{member.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                    {member.role} · {member.email}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Assigned: {member.totalAssigned}</span>
                <span style={{ color: 'var(--color-story)', fontWeight: 600 }}>{member.completionRate}% done</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${member.completionRate}%`, backgroundColor: member.color || '#3B82F6' }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
