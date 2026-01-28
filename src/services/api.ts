// API Service for Smart Attendance Backend
const API_BASE_URL = 'http://localhost/Admin_Panel_Backend/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface Timetable {
  tid: number;
  semid: number;
  cid: number;
  sid: number;
  uid?: number; // Added to fix lint error
  batch: string;
  day_of_week: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  time_start: string;
  time_end: string;
  created_at?: string;
  semester_info?: string;
  class_info?: string;
  subject_name?: string;
}

interface Attendance {
  aid: number;
  created_at: string;
  // Add other attendance properties here
}

class ApiService {
  private async makeRequest<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${API_BASE_URL}/${endpoint}`;
      console.log(`Making ${method} request to: ${url}`);

      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
        console.log('Request data:', data);
      }

      const response = await fetch(url, options);
      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log('Response data:', result);
      return result;
    } catch (error) {
      console.error('API Error Details:', {
        error: error,
        message: error instanceof Error ? error.message : 'Unknown error',
        endpoint,
        method,
        data
      });
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // Test API connection
  async testConnection(): Promise<ApiResponse<any>> {
    return this.makeRequest('test.php');
  }

  // Department API methods
  async getDepartments(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('departments.php');
  }

  async getDepartment(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`departments.php?id=${id}`);
  }

  async createDepartment(department: { d_name: string, has_divisions?: boolean }): Promise<ApiResponse<any>> {
    return this.makeRequest('departments.php', 'POST', department);
  }

  async updateDepartment(department: { did: number; d_name: string; has_divisions?: boolean }): Promise<ApiResponse<any>> {
    return this.makeRequest('departments.php', 'PUT', department);
  }

  async deleteDepartment(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('departments.php', 'DELETE', { did: id });
  }

  // Division API methods
  async getDivisions(departmentId?: number): Promise<ApiResponse<any[]>> {
    const endpoint = departmentId ? `divisions.php?department_id=${departmentId}` : 'divisions.php';
    return this.makeRequest(endpoint);
  }

  async getDivision(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`divisions.php?id=${id}`);
  }

  async createDivision(division: { division_name: string; department_id: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('divisions.php', 'POST', division);
  }

  async updateDivision(division: { did: number; division_name: string; department_id: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('divisions.php', 'PUT', division);
  }

  async deleteDivision(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('divisions.php', 'DELETE', { did: id });
  }

  // Batch API methods
  async getBatches(classId: number): Promise<ApiResponse<any[]>> {
    return this.makeRequest(`batches.php?class_id=${classId}`);
  }

  async createBatch(batch: { batch_name: string; class_id: number; strength?: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('batches.php', 'POST', batch);
  }

  async updateBatch(batch: { bid: number; batch_name: string; class_id: number; strength?: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('batches.php', 'PUT', batch);
  }

  async deleteBatch(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('batches.php', 'DELETE', { bid: id });
  }

  // Semester API methods
  async getSemesters(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('semesters.php');
  }

  async getSemester(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`semesters.php?id=${id}`);
  }

  async getActiveSemester(): Promise<ApiResponse<any>> {
    return this.makeRequest('semesters.php?active=true');
  }

  async createSemester(semester: { semester_number: number; year: number; active_status?: boolean }): Promise<ApiResponse<any>> {
    return this.makeRequest('semesters.php', 'POST', semester);
  }

  async updateSemester(semester: { semid: number; semester_number: number; year: number; active_status?: boolean }): Promise<ApiResponse<any>> {
    return this.makeRequest('semesters.php', 'PUT', semester);
  }

  async deleteSemester(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('semesters.php', 'DELETE', { semid: id });
  }

  // Class API methods
  async getClasses(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('classes.php');
  }

  async getClass(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`classes.php?id=${id}`);
  }

  async getClassesByDepartment(departmentId: number): Promise<ApiResponse<any[]>> {
    return this.makeRequest(`classes.php?department=${departmentId}`);
  }

  async createClass(classData: { division: string; did: number; semid?: number; strength?: number; batches?: (string | { name: string; strength?: number })[] }): Promise<ApiResponse<any>> {
    return this.makeRequest('classes.php', 'POST', classData);
  }

  async updateClass(classData: { cid: number; division: string; did: number; semid?: number; strength?: number; batches?: (string | { bid?: number; name: string; strength?: number })[] }): Promise<ApiResponse<any>> {
    return this.makeRequest('classes.php', 'PUT', classData);
  }

  async deleteClass(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('classes.php', 'DELETE', { cid: id });
  }

  // Subject API methods
  async getSubjects(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('subjects.php');
  }

  async getSubject(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`subjects.php?id=${id}`);
  }

  async searchSubjects(searchTerm: string): Promise<ApiResponse<any[]>> {
    return this.makeRequest(`subjects.php?search=${encodeURIComponent(searchTerm)}`);
  }

  async createSubject(subject: { s_name: string; subject_code: string; did: number; semid?: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('subjects.php', 'POST', subject);
  }

  async updateSubject(subject: { sid: number; s_name: string; subject_code: string; did: number; semid?: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('subjects.php', 'PUT', subject);
  }

  async deleteSubject(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('subjects.php', 'DELETE', { sid: id });
  }

  // Timetable API methods
  async getTimetables(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('timetable.php');
  }

  async getTimetable(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`timetable.php?id=${id}`);
  }

  async createTimetable(timetable: Omit<Timetable, 'tid' | 'created_at'>): Promise<ApiResponse<any>> {
    return this.makeRequest('timetable.php', 'POST', timetable);
  }

  async updateTimetable(timetable: Timetable): Promise<ApiResponse<any>> {
    return this.makeRequest('timetable.php', 'PUT', timetable);
  }

  async deleteTimetable(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('timetable.php', 'DELETE', { tid: id });
  }

  // Attendance API methods
  async getAttendance(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('attendance.php');
  }

  async getAttendanceById(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`attendance.php?id=${id}`);
  }

  async createAttendance(attendance: Omit<Attendance, 'aid' | 'created_at'>): Promise<ApiResponse<any>> {
    return this.makeRequest('attendance.php', 'POST', attendance);
  }

  async updateAttendance(attendance: Attendance): Promise<ApiResponse<any>> {
    return this.makeRequest('attendance.php', 'PUT', attendance);
  }

  async deleteAttendance(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('attendance.php', 'DELETE', { aid: id });
  }

  // User API methods
  async getUsers(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('users.php');
  }

  async getUser(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest(`users.php?id=${id}`);
  }

  async getUsersByRole(role: string): Promise<ApiResponse<any[]>> {
    return this.makeRequest(`users.php?role=${role}`);
  }

  async getUsersByDepartment(departmentId: number): Promise<ApiResponse<any[]>> {
    return this.makeRequest(`users.php?department=${departmentId}`);
  }

  async createUser(user: { userid: string; name: string; email: string; password: string; role: string; did: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('users.php', 'POST', user);
  }

  async updateUser(user: { uid: number; userid: string; name: string; email: string; role: string; did: number }): Promise<ApiResponse<any>> {
    return this.makeRequest('users.php', 'PUT', user);
  }

  async updateUserPassword(user: { uid: number; password: string }): Promise<ApiResponse<any>> {
    return this.makeRequest('users.php', 'PUT', user);
  }

  async deleteUser(id: number): Promise<ApiResponse<any>> {
    return this.makeRequest('users.php', 'DELETE', { uid: id });
  }
}

export const apiService = new ApiService();
