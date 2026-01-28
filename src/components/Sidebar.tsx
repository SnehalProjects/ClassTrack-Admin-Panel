import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ActivePage } from './AdminLayout';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  BookOpen, 
  Calendar, 
  Clock, 
  UserCheck,
  GraduationCap,
  LogOut,
  X
} from 'lucide-react';

interface SidebarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  onClose: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'classes', label: 'Classes', icon: GraduationCap },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'semesters', label: 'Semesters', icon: Calendar },
  { id: 'timetable', label: 'Timetable', icon: Clock },
  { id: 'attendance', label: 'Attendance', icon: UserCheck },
] as const;

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage, onClose }) => {
  const { user, logout } = useAuth();

  const handlePageChange = (page: ActivePage) => {
    setActivePage(page);
    onClose(); // Close mobile sidebar
  };

  return (
    <div className="h-full bg-white shadow-lg flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="ml-3">
              <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
              <p className="text-sm text-gray-600">Attendance System</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handlePageChange(id as ActivePage)}
            className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
              activePage === id
                ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Icon className={`w-5 h-5 mr-3 ${activePage === id ? 'text-blue-600' : 'text-gray-500'}`} />
            <span className="font-medium">{label}</span>
          </button>
        ))}
      </nav>

      {/* User info and logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
            <Users className="w-5 h-5 text-gray-600" />
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-600 capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center px-4 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};