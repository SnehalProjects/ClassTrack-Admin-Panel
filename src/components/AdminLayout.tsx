import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Dashboard } from './Dashboard';
import { DepartmentManager } from './DepartmentManager';
import { ClassManager } from './ClassManager';
import { SubjectManager } from './SubjectManager';
import { UserManager } from './UserManager';
import { SemesterManager } from './SemesterManager';
import { TimetableManager } from './TimetableManager'; 
import { AttendanceViewer } from './AttendanceViewer';
import { Menu, X } from 'lucide-react';

export type ActivePage = 'dashboard' | 'departments' | 'classes' | 'subjects' | 'users' | 'semesters' | 'timetable' | 'attendance';

export const AdminLayout: React.FC = () => {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} />;
      case 'departments':
        return <DepartmentManager />;
      case 'classes':
        return <ClassManager />;
      case 'subjects':
        return <SubjectManager />;
      case 'users':
        return <UserManager />;
      case 'semesters':
        return <SemesterManager />;
      case 'timetable':
        return <TimetableManager />;
      case 'attendance':
        return <AttendanceViewer />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-50 w-64 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <Sidebar 
          activePage={activePage} 
          setActivePage={setActivePage}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <div className="lg:hidden bg-white shadow-sm px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Admin Panel</h1>
          <div className="w-10" />
        </div>

        {/* Content area */}
        <div className="flex-1 overflow-auto">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};