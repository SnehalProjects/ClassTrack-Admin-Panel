import React from 'react';
import { Building2, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface DepartmentData {
  did: number;
  name: string;
  code: string;
  student_count: number;
  overall_attendance: number;
  trend: number;
  breakdown: {
    high: number;
    medium: number;
    low: number;
  };
}

interface DepartmentOverviewProps {
  data: DepartmentData[];
}

export const DepartmentOverview: React.FC<DepartmentOverviewProps> = ({ data }) => {
  
  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    if (trend < 0) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getThemeColor = (percentage: number) => {
      if (percentage >= 75) return 'emerald';
      if (percentage >= 65) return 'amber';
      return 'red';
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900">Department Overview</h3>
        <p className="text-sm text-gray-500">Attendance breakdown by department</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((dept) => {
          const totalBreakdown = dept.breakdown.high + dept.breakdown.medium + dept.breakdown.low;
          // Calculate percentages for the progress bar based on breakdown counts
          // Check for divide by zero
          const highPct = totalBreakdown ? (dept.breakdown.high / totalBreakdown) * 100 : 0;
          const medPct = totalBreakdown ? (dept.breakdown.medium / totalBreakdown) * 100 : 0;
          const lowPct = totalBreakdown ? (dept.breakdown.low / totalBreakdown) * 100 : 0;
          
          const themeColor = getThemeColor(dept.overall_attendance);
          
          return (
            <div key={dept.did} className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow bg-white">
              {/* Header: Icon & Name */}
              <div className="flex items-start mb-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 bg-${themeColor}-50`}>
                  <Building2 className={`w-5 h-5 text-${themeColor}-600`} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{dept.code}</div>
                  <div className="font-bold text-gray-900 leading-tight">{dept.name}</div>
                </div>
              </div>

              {/* Stats: Percentage & Students */}
              <div className="mb-4">
                <div className="flex items-baseline mb-1">
                  <span className={`text-3xl font-bold text-${themeColor}-500 mr-2`}>
                    {dept.overall_attendance}%
                  </span>
                  <div className="flex items-center text-sm font-medium">
                    {getTrendIcon(dept.trend)}
                    <span className={`ml-1 ${dept.trend > 0 ? 'text-emerald-500' : dept.trend < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                      {Math.abs(dept.trend)}%
                    </span>
                  </div>
                </div>
                <div className="text-sm text-gray-500 font-medium">
                  {dept.student_count} students
                </div>
              </div>

              {/* Breakdown Bar */}
              <div className="mb-3">
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden flex">
                    {highPct > 0 && <div style={{ width: `${highPct}%` }} className="h-full bg-emerald-500" />}
                    {medPct > 0 && <div style={{ width: `${medPct}%` }} className="h-full bg-amber-400" />}
                    {lowPct > 0 && <div style={{ width: `${lowPct}%` }} className="h-full bg-red-500" />}
                </div>
              </div>

              {/* Breakdown Legend/Counts */}
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></div>
                   <span className="text-gray-600 font-medium">{dept.breakdown.high}</span>
                </div>
                <div className="flex items-center">
                   <div className="w-2 h-2 rounded-full bg-amber-400 mr-2"></div>
                   <span className="text-gray-600 font-medium">{dept.breakdown.medium}</span>
                </div>
                <div className="flex items-center">
                   <div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>
                   <span className="text-gray-600 font-medium">{dept.breakdown.low}</span>
                </div>
              </div>
            </div>
          );
        })}
        {data.length === 0 && (
            <div className="col-span-3 text-center py-8 text-gray-400">
                No department data available.
            </div>
        )}
      </div>
    </div>
  );
};
