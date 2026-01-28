import React, { useState } from 'react';
import { apiService } from '../services/api';

export const ApiDebugger: React.FC = () => {
  const [testResult, setTestResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testApiConnection = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.testConnection();
      setTestResult(result);
    } catch (error) {
      setTestResult({ success: false, message: 'Test failed', error });
    } finally {
      setIsLoading(false);
    }
  };

  const testDepartmentApi = async () => {
    setIsLoading(true);
    try {
      const result = await apiService.getDepartments();
      setTestResult(result);
    } catch (error) {
      setTestResult({ success: false, message: 'Department API test failed', error });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Debugger</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test API Connection</h2>
          
          <div className="space-y-4">
            <button
              onClick={testApiConnection}
              disabled={isLoading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Testing...' : 'Test Basic API Connection'}
            </button>
            
            <button
              onClick={testDepartmentApi}
              disabled={isLoading}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 ml-4"
            >
              {isLoading ? 'Testing...' : 'Test Department API'}
            </button>
          </div>
        </div>

        {testResult && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>
            <div className={`p-4 rounded ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <pre className="whitespace-pre-wrap text-sm">
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Debugging Steps</h2>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Make sure XAMPP/WAMP is running (Apache + MySQL)</li>
            <li>Check if <code>http://localhost/Admin_Panel_Backend/debug.php</code> works</li>
            <li>Check if <code>http://localhost/Admin_Panel_Backend/api/test.php</code> works</li>
            <li>Verify database connection in phpMyAdmin</li>
            <li>Check browser console for detailed error messages</li>
            <li>Ensure <code>smart_attendance.sql</code> is imported</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
