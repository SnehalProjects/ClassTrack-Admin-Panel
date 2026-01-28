import React from 'react';

interface ClassData {
  name: string; // Format expected: "6CE1 (Computer Engineering)"
  attendance: number;
}

interface ClassWiseAttendanceProps {
  data: ClassData[];
}

const getStatus = (percentage: number) => {
  if (percentage >= 75) return { label: 'Healthy', color: 'bg-emerald-100 text-emerald-600', barColor: 'bg-emerald-500' };
  if (percentage >= 65) return { label: 'Warning', color: 'bg-amber-100 text-amber-600', barColor: 'bg-amber-500' };
  return { label: 'Critical', color: 'bg-red-100 text-red-600', barColor: 'bg-red-600' };
};

export const ClassWiseAttendance: React.FC<ClassWiseAttendanceProps> = ({ data }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900">Class-wise Attendance</h3>
        <p className="text-sm text-gray-500">Attendance status across all classes</p>
      </div>

      <div className="space-y-6">
        {data.map((item, index) => {
          // Parse name "6CE1 (Computer Engineering)" -> division: "6CE1", dept: "Computer Engineering"
          // If format doesn't match, fallback nicely
          const nameParts = item.name.match(/^(.+?)\s*\((.+)\)$/);
          const division = nameParts ? nameParts[1] : item.name;
          const department = nameParts ? nameParts[2] : '';

          const status = getStatus(item.attendance);

          return (
            <div key={index} className="w-full">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                   <span className="font-bold text-gray-900 text-base">{division}</span>
                   {department && <span className="text-sm text-gray-500 font-light">{department}</span>}
                </div>
                
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                    {status.label}
                  </span>
                  <span className="font-bold text-gray-900 w-8 text-right">{item.attendance}%</span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${status.barColor}`} 
                  style={{ width: `${item.attendance}%` }}
                ></div>
              </div>
            </div>
          );
        })}
        
        {data.length === 0 && (
           <p className="text-center text-gray-400 py-4">No class data available.</p>
        )}
      </div>
    </div>
  );
};
