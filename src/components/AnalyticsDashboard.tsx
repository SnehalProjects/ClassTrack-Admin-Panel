import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, AlertTriangle, Calendar, Filter 
} from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { ClassWiseAttendance } from './ClassWiseAttendance';
import { DepartmentOverview } from './DepartmentOverview';

interface AnalyticsProps {
  userRole?: string; // 'principal' | 'hod'
  departmentId?: string; // If HOD, this is pre-filled
}

export const AnalyticsDashboard: React.FC<AnalyticsProps> = ({ userRole = 'principal', departmentId }) => {
  const { departments, classes } = useData();
  
  // State for filters
  const [selectedDept, setSelectedDept] = useState<string>(departmentId || '');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [dateRange, setDateRange] = useState<string>('all'); // all, week, month
  
  // State for Data
  const [stats, setStats] = useState<any>({
    overall_attendance: 0,
    weekly_attendance: 0,
    low_attendance_classes: 0,
    total_lectures: 0
  });
  const [classComparison, setClassComparison] = useState<any[]>([]);
  const [departmentOverview, setDepartmentOverview] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch Data Function
  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const baseUrl = 'http://localhost/Admin_Panel_Backend/api/analytics.php';
      const params = new URLSearchParams();
      if (selectedDept) params.append('did', selectedDept);
      if (selectedClass) params.append('cid', selectedClass);
      params.append('range', dateRange);

      // 1. Stats
      const statsRes = await fetch(`${baseUrl}?type=stats&${params.toString()}`);
      const statsData = await statsRes.json();
      setStats(statsData);

      // 3. Class Comparison
      const classRes = await fetch(`${baseUrl}?type=class_comparison&${params.toString()}`);
      const classData = await classRes.json();
      setClassComparison(classData);

       // 5. Department Overview
       const deptRes = await fetch(`${baseUrl}?type=department_overview&${params.toString()}`);
       const deptData = await deptRes.json();
       setDepartmentOverview(deptData);

    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDept, selectedClass, dateRange]);

  // Derived check for role restriction
  const canSelectDept = userRole === 'principal';

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div>
           <h2 className="text-xl font-bold text-gray-800">Attendance Analytics</h2>
           <p className="text-sm text-gray-500">Insights and Performance Overview</p>
        </div>
        
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          {canSelectDept && (
             <select 
               className="p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500"
               value={selectedDept}
               onChange={(e) => { setSelectedDept(e.target.value); setSelectedClass(''); }}
             >
               <option value="">All Departments</option>
               {departments.map(d => (
                 <option key={d.did} value={d.did}>{d.d_name}</option>
               ))}
             </select>
          )}

          <select 
             className="p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500"
             value={selectedClass}
             onChange={(e) => setSelectedClass(e.target.value)}
             disabled={!selectedDept && classes.length > 50} // Optimization: don't show all classes if no dept selected
          >
            <option value="">All Classes</option>
            {classes
              .filter(c => !selectedDept || c.did.toString() === selectedDept.toString())
              .map(c => (
                <option key={c.cid} value={c.cid}>{c.division}</option>
            ))}
          </select>

          <select 
             className="p-2 border rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-blue-500"
             value={dateRange}
             onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="week">Past Week</option>
            <option value="month">Past Month</option>
          </select>
          
          <button onClick={fetchAnalytics} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10">Loading analytics...</div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard 
              title="Overall Attendance" 
              value={`${stats.overall_attendance}%`} 
              icon={TrendingUp} 
              color="blue"
            />
            <StatsCard 
              title="This Week" 
              value={`${stats.weekly_attendance}%`} 
              icon={Calendar} 
              color="indigo" 
              trend={stats.weekly_attendance >= stats.overall_attendance ? 'up' : 'down'}
            />
            <StatsCard 
              title="Classes < 75%" 
              value={stats.low_attendance_classes} 
              icon={AlertTriangle} 
              color="red"
            />
            <StatsCard 
              title="Total Lectures" 
              value={stats.total_lectures} 
              icon={Users} 
              color="emerald"
            />
          </div>

          {/* Main Content Area */}
           <div className="space-y-6 lg:col-span-2">
             <DepartmentOverview data={departmentOverview} />
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             {/* Left Column: Class-wise Attendance */}
              <div className="space-y-6 lg:col-span-2">
                  <ClassWiseAttendance data={classComparison} />
              </div>
           </div>
        </>
      )}
    </div>
  );
};

// Helper Components & Functions
const StatsCard = ({ title, value, icon: Icon, color, trend }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
    </div>
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center bg-${color}-100 text-${color}-600`}>
      <Icon size={24} />
    </div>
    {/* Simple Trend Indicator if needed */}
  </div>
);


