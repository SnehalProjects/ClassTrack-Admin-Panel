import React, { useEffect, useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Building2, GraduationCap, BookOpen, Users, Calendar, CheckCircle, Clock } from 'lucide-react';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { ActivePage } from './AdminLayout';

interface DashboardProps {
  onNavigate: (page: ActivePage) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { departments, classes, subjects, users, semesters } = useData();
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);
  
  const activeSemester = semesters.find(s => s.active_status);
  
  const stats = [
    {
      label: 'Departments',
      value: departments.length,
      icon: Building2,
      color: 'bg-blue-500'
    },
    {
      label: 'Classes',
      value: classes.length,
      icon: GraduationCap,
      color: 'bg-emerald-500'
    },
    {
      label: 'Subjects',
      value: subjects.length,
      icon: BookOpen,
      color: 'bg-purple-500'
    },
    {
      label: 'Users',
      value: users.length,
      icon: Users,
      color: 'bg-orange-500'
    }
  ];

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await fetch('http://localhost/Admin_Panel_Backend/api/analytics.php?type=recent_submissions');
        const data = await res.json();
        if (Array.isArray(data)) {
          setRecentSubmissions(data);
        }
      } catch (err) {
        console.error("Error fetching recent submissions", err);
      }
    };
    fetchRecent();
  }, []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome to the Student Attendance Management System</p>
      </div>

      {/* Current Semester Status */}
      <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <h2 className="text-lg font-semibold text-gray-900">Current Active Semester</h2>
              <p className="text-gray-600">
                {activeSemester ? (
                  `${activeSemester.semester_number % 2 === 0 ? 'Even' : 'Odd'} Semester ${activeSemester.year}`
                ) : (
                  'No active semester set'
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-400 mr-2" />
            <span className="text-sm text-gray-600">
              {activeSemester ? 'Active' : 'Not Set'}
            </span>
          </div>
        </div>
      </div>

      {/* NEW: Analytics Section */}
      <div className="mb-8">
         <AnalyticsDashboard userRole="principal" />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions & Recent Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={() => onNavigate('timetable')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-600">Manage Timetable</div>
              <div className="text-sm text-gray-600">Add or edit class schedules</div>
            </button>
            <button 
              onClick={() => onNavigate('attendance')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-600">View Attendance</div>
              <div className="text-sm text-gray-600">Monitor student attendance records</div>
            </button>
            <button 
              onClick={() => onNavigate('users')}
              className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-600">Manage Users</div>
              <div className="text-sm text-gray-600">Add faculty and administrative users</div>
            </button>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Submissions</h3>
          {recentSubmissions.length > 0 ? (
            <div className="space-y-3">
              {recentSubmissions.map((sub, idx) => (
                <div key={idx} className="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    sub.percentage >= 75 ? 'bg-green-500' : 
                    sub.percentage >= 65 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                       <span className="text-sm font-medium text-gray-900">{sub.subject_name || sub.s_name}</span>
                       <span className="text-xs text-gray-500">{sub.date}</span>
                    </div>
                    <div className="flex justify-between mt-1">
                       <span className="text-xs text-gray-600">{sub.division} ({sub.d_code}) - {sub.faculty_name}</span>
                       <span className="text-xs font-bold text-gray-700">{Math.round(sub.percentage)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No recent submissions found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};