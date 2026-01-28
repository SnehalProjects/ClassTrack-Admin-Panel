import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { UserCheck, Calendar, Filter, TrendingUp, TrendingDown } from 'lucide-react';

export const AttendanceViewer: React.FC = () => {
  const { attendance, users, classes, subjects, departments } = useData();
  const [filters, setFilters] = useState({
    date: '',
    cid: '',
    sid: '',
    uid: ''
  });

  const filteredAttendance = attendance.filter(record => {
    return (
      (!filters.date || record.date === filters.date) &&
      (!filters.cid || record.cid === Number(filters.cid)) &&
      (!filters.sid || record.sid === Number(filters.sid)) &&
      (!filters.uid || record.uid === Number(filters.uid))
    );
  });

  const getFacultyName = (uid: number) => {
    return users.find(u => u.uid === uid)?.name || 'Unknown';
  };

  const getClassInfo = (cid: number) => {
    const classItem = classes.find(c => c.cid === cid);
    if (!classItem) return 'Unknown';
    const department = departments.find(d => d.did === classItem.did);
    return `${classItem.division} - ${department?.d_name || 'Unknown'}`;
  };

  const getSubjectName = (sid: number) => {
    return subjects.find(s => s.sid === sid)?.s_name || 'Unknown';
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 85) return 'text-green-600 bg-green-100';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPercentageIcon = (percentage: number) => {
    if (percentage >= 85) return <TrendingUp className="w-4 h-4" />;
    return <TrendingDown className="w-4 h-4" />;
  };

  const averageAttendance = filteredAttendance.length > 0 
    ? filteredAttendance.reduce((sum, record) => sum + record.percentage, 0) / filteredAttendance.length 
    : 0;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Records</h1>
          <p className="text-gray-600">View and filter student attendance records</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-blue-100 px-4 py-2 rounded-lg">
            <div className="text-sm text-blue-600">Average Attendance</div>
            <div className="text-2xl font-bold text-blue-700">{averageAttendance.toFixed(1)}%</div>
          </div>
          <div className="bg-green-100 px-4 py-2 rounded-lg">
            <div className="text-sm text-green-600">Total Records</div>
            <div className="text-2xl font-bold text-green-700">{filteredAttendance.length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 text-gray-600 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="date_filter" className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              id="date_filter"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label htmlFor="class_filter" className="block text-sm font-medium text-gray-700 mb-2">
              Class
            </label>
            <select
              id="class_filter"
              value={filters.cid}
              onChange={(e) => setFilters({ ...filters, cid: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls.cid} value={cls.cid}>
                  {getClassInfo(cls.cid)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="subject_filter" className="block text-sm font-medium text-gray-700 mb-2">
              Subject
            </label>
            <select
              id="subject_filter"
              value={filters.sid}
              onChange={(e) => setFilters({ ...filters, sid: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Subjects</option>
              {subjects.map((subj) => (
                <option key={subj.sid} value={subj.sid}>
                  {subj.s_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="faculty_filter" className="block text-sm font-medium text-gray-700 mb-2">
              Faculty
            </label>
            <select
              id="faculty_filter"
              value={filters.uid}
              onChange={(e) => setFilters({ ...filters, uid: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Faculty</option>
              {users.filter(u => u.role === 'faculty').map((user) => (
                <option key={user.uid} value={user.uid}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setFilters({ date: '', cid: '', sid: '', uid: '' })}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">ID</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Date</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Faculty</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Class</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Subject</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Batch</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Time</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Attendance</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAttendance.map((record) => (
                <tr key={record.aid} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900">{record.aid}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-gray-900">{record.date}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">{getFacultyName(record.uid)}</td>
                  <td className="py-4 px-6 text-gray-600">{getClassInfo(record.cid)}</td>
                  <td className="py-4 px-6 text-gray-600">{getSubjectName(record.sid)}</td>
                  <td className="py-4 px-6 text-gray-600">{record.batch}</td>
                  <td className="py-4 px-6">
                    <div className="text-sm text-gray-600">
                      {record.time_start} - {record.time_end}
                    </div>
                    <div className="text-xs text-gray-500">{record.day_of_week}</div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <UserCheck className="w-4 h-4 text-blue-600 mr-2" />
                      <div>
                        <div className="font-medium text-gray-900">{record.present_count} present</div>
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPercentageColor(record.percentage)}`}>
                          {getPercentageIcon(record.percentage)}
                          <span className="ml-1">{record.percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600 max-w-xs">
                    <div className="truncate" title={record.summary}>
                      {record.summary}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAttendance.length === 0 && (
          <div className="py-12 text-center">
            <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No attendance records found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};