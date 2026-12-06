import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { BoardProvider, useBoard } from './context/BoardContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { KanbanBoard } from './components/board/KanbanBoard';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { CreateTaskModal } from './components/modals/CreateTaskModal';
import { TaskDetailModal } from './components/modals/TaskDetailModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';
import { ProjectModal } from './components/modals/ProjectModal';
import { UserModal } from './components/UserModal';
import { ToastContainer } from './components/common/ToastContainer';

const MainLayout = () => {
  const { activeView } = useBoard();

  return (
    <div className="jira-app-container">
      {/* Top Navbar */}
      <Navbar />

      <div className="jira-main-wrapper">
        {/* Collapsible Left Sidebar */}
        <Sidebar />

        {/* Content Area (Board or Analytics) */}
        <main className="jira-content-area">
          {activeView === 'board' ? <KanbanBoard /> : <AnalyticsView />}
        </main>
      </div>

      {/* Global Modals & Notifications */}
      <CreateTaskModal />
      <TaskDetailModal />
      <DeleteConfirmModal />
      <ProjectModal />
      <UserModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ProtectedRoute>
        <BoardProvider>
          <MainLayout />
        </BoardProvider>
      </ProtectedRoute>
    </AuthProvider>
  );
}
