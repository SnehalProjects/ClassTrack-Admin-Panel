import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { apiService } from '../services/api';

export interface Department {
  did: number;
  d_name: string;
  has_divisions: boolean;
}

export interface Division {
  did: number;
  division_name: string;
  department_id: number;
  department_name?: string;
  created_at?: string;
}

export interface Batch {
  bid: number;
  batch_name: string;
  class_id: number;
  strength?: number; // Added strength
  created_at?: string;
}

export interface Class {
  cid: number;
  division: string;
  did: number;
  semid?: number;
  strength?: number; // Added strength
  department_name?: string;
  semester_number?: number;
  batches?: (string | { name: string; strength?: number })[]; // Updated to accept objects
}

export interface Subject {
  sid: number;
  s_name: string;
  subject_code: string;
  did: number;
  semid?: number;
  department_name?: string;
  semester_number?: number;
}

export interface User {
  uid: number;
  userid: string; // Added userid
  name: string;
  email: string;
  role: 'admin' | 'faculty' | 'hod' | 'principal';
  did: number;
  department_name?: string;
  password?: string;
}

export interface Semester {
  semid: number;
  semester_number: number;
  year: number;
  active_status: boolean;
}

export interface Timetable {
  tid: number;
  semid: number;
  cid: number;
  sid: number;
  uid?: number; // Faculty ID
  batch?: string; // Optional, empty for whole class
  room_number?: string;
  lab_group_id?: string;
  day_of_week: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  time_start: string;
  time_end: string;
  created_at?: string;
  semester_info?: string;
  class_info?: string;
  subject_name?: string;
  faculty_name?: string;
}

export interface Attendance {
  aid: number;
  uid: number;
  cid: number;
  sid: number;
  date: string;
  batch: string;
  day_of_week: string;
  time_start: string;
  time_end: string;
  present_count: number;
  percentage: number;
  summary: string;
  created_at: string;
  faculty_name?: string;
  class_info?: string;
  subject_name?: string;
}

interface DataContextType {
  departments: Department[];
  divisions: Division[];
  batches: Batch[];
  classes: Class[];
  subjects: Subject[];
  users: User[];
  semesters: Semester[];
  timetables: Timetable[];
  attendance: Attendance[];
  loading: boolean;
  error: string | null;
  addDepartment: (dept: Omit<Department, 'did'>) => Promise<boolean>;
  updateDepartment: (dept: Department) => Promise<boolean>;
  deleteDepartment: (did: number) => Promise<boolean>;
  addDivision: (div: Omit<Division, 'did' | 'created_at'>) => Promise<boolean>;
  updateDivision: (div: Division) => Promise<boolean>;
  deleteDivision: (did: number) => Promise<boolean>;
  getDivisionsByDepartment: (departmentId: number) => Division[];
  addBatch: (batch: Omit<Batch, 'bid' | 'created_at'>) => Promise<boolean>;
  updateBatch: (batch: Batch) => Promise<boolean>;
  deleteBatch: (bid: number) => Promise<boolean>;
  getBatchesByClass: (classId: number) => Batch[]; 
  addClass: (cls: Omit<Class, 'cid'>) => Promise<boolean>;
  updateClass: (cls: Class) => Promise<boolean>;
  deleteClass: (cid: number) => Promise<boolean>;
  addSubject: (subj: Omit<Subject, 'sid'>) => Promise<boolean>;
  updateSubject: (subj: Subject) => Promise<boolean>;
  deleteSubject: (sid: number) => Promise<boolean>;
  addUser: (user: Omit<User, 'uid'> & { password?: string }) => void;
  updateUser: (user: User) => void;
  deleteUser: (uid: number) => void;
  addSemester: (sem: Omit<Semester, 'semid'>) => Promise<boolean>;
  updateSemester: (sem: Semester) => Promise<boolean>;
  deleteSemester: (semid: number) => Promise<boolean>;
  setActiveSemester: (semid: number) => Promise<boolean>;
  addTimetable: (tt: Omit<Timetable, 'tid' | 'created_at'>) => Promise<boolean>;
  updateTimetable: (tt: Timetable) => Promise<boolean>;
  deleteTimetable: (tid: number) => Promise<boolean>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // State
  const [departments, setDepartments] = useState<Department[]>([]);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load all data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          loadDepartments(),
          loadDivisions(),
          loadClasses(),
          loadSubjects(),
          loadSemesters(),
          loadTimetables(),
          loadAttendance(),
          loadUsers(),
        ]);
      } catch (err) {
        setError('Failed to load data');
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Department functions
  const loadDepartments = async () => {
    const response = await apiService.getDepartments();
    if (response.success && response.data) {
      // Ensure has_divisions is always a boolean
      const departmentsWithBoolean = response.data.map(dept => ({
        ...dept,
        has_divisions: Boolean(dept.has_divisions)
      }));
      setDepartments(departmentsWithBoolean);
    } else {
      throw new Error(response.message || 'Failed to load departments');
    }
  };

  const addDepartment = async (dept: Omit<Department, 'did'>): Promise<boolean> => {
    try {
      const response = await apiService.createDepartment({
        d_name: dept.d_name,
        has_divisions: Boolean(dept.has_divisions) // Ensure boolean
      });
      
      if (response.success) {
        await loadDepartments();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding department:', error);
      return false;
    }
  };

  const updateDepartment = async (dept: Department): Promise<boolean> => {
    try {
      const response = await apiService.updateDepartment({
        did: dept.did,
        d_name: dept.d_name,
        has_divisions: Boolean(dept.has_divisions) // Ensure boolean
      });
      
      if (response.success) {
        await loadDepartments();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating department:', error);
      return false;
    }
  };

  const deleteDepartment = async (did: number): Promise<boolean> => {
    const response = await apiService.deleteDepartment(did);
    if (response.success) {
      await loadDepartments();
      return true;
    }
    return false;
  };

  // Division functions
  const loadDivisions = async (departmentId?: number) => {
    const response = await apiService.getDivisions(departmentId);
    if (response.success && response.data) {
      setDivisions(response.data);
    } else {
      throw new Error(response.message || 'Failed to load divisions');
    }
  };

  const addDivision = async (div: Omit<Division, 'did' | 'created_at'>): Promise<boolean> => {
    const response = await apiService.createDivision({
      division_name: div.division_name,
      department_id: div.department_id
    });
    
    if (response.success) {
      await loadDivisions();
      return true;
    }
    return false;
  };

  const updateDivision = async (div: Division): Promise<boolean> => {
    const response = await apiService.updateDivision({
      did: div.did,
      division_name: div.division_name,
      department_id: div.department_id
    });
    
    if (response.success) {
      await loadDivisions();
      return true;
    }
    return false;
  };

  const deleteDivision = async (did: number): Promise<boolean> => {
    const response = await apiService.deleteDivision(did);
    if (response.success) {
      await loadDivisions();
      return true;
    }
    return false;
  };

  const getDivisionsByDepartment = (departmentId: number): Division[] => {
    return divisions.filter(div => div.department_id === departmentId);
  };

  // Batch functions
  const loadBatches = async (classId: number) => {
    // Note: You might need to update apiService.getBatches to accept classId and query correct endpoint
    const response = await apiService.getBatches(classId); 
    if (response.success && response.data) {
      setBatches(prev => {
        // Remove old batches for this class and add new ones
        const filtered = prev.filter(b => b.class_id !== classId);
        return [...filtered, ...(Array.isArray(response.data) ? response.data : [])];
      });
    } else {
      throw new Error(response.message || 'Failed to load batches');
    }
  };

  const addBatch = async (batch: Omit<Batch, 'bid' | 'created_at'>): Promise<boolean> => {
    const response = await apiService.createBatch({
      batch_name: batch.batch_name,
      class_id: batch.class_id
    });
    
    if (response.success) {
      await loadBatches(batch.class_id);
      return true;
    }
    return false;
  };

  const updateBatch = async (batch: Batch): Promise<boolean> => {
    const response = await apiService.updateBatch({
      bid: batch.bid,
      batch_name: batch.batch_name,
      class_id: batch.class_id
    });
    
    if (response.success) {
      await loadBatches(batch.class_id);
      return true;
    }
    return false;
  };

  const deleteBatch = async (bid: number): Promise<boolean> => {
    const batch = batches.find(b => b.bid === bid);
    if (!batch) return false;
    
    const response = await apiService.deleteBatch(bid);
    if (response.success) {
      await loadBatches(batch.class_id);
      return true;
    }
    return false;
  };

  const getBatchesByClass = (classId: number): Batch[] => {
    return batches.filter(batch => batch.class_id === classId);
  };

  // Class functions
  const loadClasses = async () => {
    const response = await apiService.getClasses();
    if (response.success && response.data) {
      setClasses(response.data);
    } else {
      throw new Error(response.message || 'Failed to load classes');
    }
  };

  const addClass = async (cls: Omit<Class, 'cid'>): Promise<boolean> => {
    const response = await apiService.createClass(cls);
    if (response.success) {
      await loadClasses();
      return true;
    }
    return false;
  };

  const updateClass = async (cls: Class): Promise<boolean> => {
    const response = await apiService.updateClass(cls);
    if (response.success) {
      await loadClasses();
      return true;
    }
    return false;
  };

  const deleteClass = async (cid: number): Promise<boolean> => {
    const response = await apiService.deleteClass(cid);
    if (response.success) {
      await loadClasses();
      return true;
    }
    return false;
  };

  // Subject functions
  const loadSubjects = async () => {
    const response = await apiService.getSubjects();
    if (response.success && response.data) {
      setSubjects(response.data);
    } else {
      throw new Error(response.message || 'Failed to load subjects');
    }
  };

  const addSubject = async (subj: Omit<Subject, 'sid'>): Promise<boolean> => {
    const response = await apiService.createSubject(subj);
    if (response.success) {
      await loadSubjects();
      return true;
    }
    return false;
  };

  const updateSubject = async (subj: Subject): Promise<boolean> => {
    const response = await apiService.updateSubject(subj);
    if (response.success) {
      await loadSubjects();
      return true;
    }
    return false;
  };

  const deleteSubject = async (sid: number): Promise<boolean> => {
    const response = await apiService.deleteSubject(sid);
    if (response.success) {
      await loadSubjects();
      return true;
    }
    return false;
  };

  // User functions
  const loadUsers = async () => {
    const response = await apiService.getUsers();
    if (response.success && response.data) {
      setUsers(response.data);
    } else {
      throw new Error(response.message || 'Failed to load users');
    }
  };

  const addUser = async (user: Omit<User, 'uid'> & { password?: string }) => {
    try {
      // Default password if not provided (should be provided by UI ideally)
      const userWithPassword = {
        ...user,
        userid: user.userid || '', // Ensure userid is present
        password: user.password || 'password123' 
      };
      
      const response = await apiService.createUser(userWithPassword);
      if (response.success) {
        await loadUsers();
      } else {
        setError(response.message || 'Failed to add user');
      }
    } catch (err) {
      console.error('Error adding user:', err);
      setError('Failed to add user');
    }
  };

  const updateUser = async (user: User) => {
    try {
      const response = await apiService.updateUser(user);
      if (response.success) {
        await loadUsers();
      } else {
        setError(response.message || 'Failed to update user');
      }
    } catch (err) {
      console.error('Error updating user:', err);
      setError('Failed to update user');
    }
  };

  const deleteUser = async (uid: number) => {
    try {
      const response = await apiService.deleteUser(uid);
      if (response.success) {
        await loadUsers();
      } else {
        setError(response.message || 'Failed to delete user');
      }
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('Failed to delete user');
    }
  };

  // Semester functions
  const loadSemesters = async () => {
    const response = await apiService.getSemesters();
    if (response.success && response.data) {
      setSemesters(response.data);
    } else {
      throw new Error(response.message || 'Failed to load semesters');
    }
  };

  const addSemester = async (sem: Omit<Semester, 'semid'>): Promise<boolean> => {
    const response = await apiService.createSemester({
      semester_number: sem.semester_number,
      year: sem.year,
      active_status: sem.active_status
    });
    if (response.success) {
      await loadSemesters();
      return true;
    }
    return false;
  };

  const updateSemester = async (sem: Semester): Promise<boolean> => {
    const response = await apiService.updateSemester({
      semid: sem.semid,
      semester_number: sem.semester_number,
      year: sem.year,
      active_status: sem.active_status
    });
    if (response.success) {
      await loadSemesters();
      return true;
    }
    return false;
  };

  const deleteSemester = async (semid: number): Promise<boolean> => {
    const response = await apiService.deleteSemester(semid);
    if (response.success) {
      await loadSemesters();
      return true;
    }
    return false;
  };

  const setActiveSemester = async (semid: number): Promise<boolean> => {
    try {
      // Update the semester to be active
      const semester = semesters.find(s => s.semid === semid);
      if (semester) {
        const updatedSemester = { ...semester, active_status: true };
        const success = await updateSemester(updatedSemester);
        
        if (success) {
          // Update local state to reflect the change
          setSemesters(semesters.map(s => ({ ...s, active_status: s.semid === semid })));
          return true;
        }
      }
      return false;
    } catch (err) {
      setError('Failed to set active semester');
      console.error('Error setting active semester:', err);
      return false;
    }
  };

  // Timetable functions
  const loadTimetables = async () => {
    try {
      setLoading(true);
      const response = await apiService.getTimetables();
      if (response.success && Array.isArray(response.data)) {
        setTimetables(response.data);
      } else {
        throw new Error(response.message || 'Failed to load timetables: Invalid response format');
      }
    } catch (error) {
      console.error('Error loading timetables:', error);
      setError(error instanceof Error ? error.message : 'Failed to load timetables');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addTimetable = async (tt: Omit<Timetable, 'tid' | 'created_at'>): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.createTimetable({
        ...tt,
        uid: tt.uid,
        batch: tt.batch || '',
        room_number: tt.room_number || '',
        lab_group_id: tt.lab_group_id || ''
      });
      if (response.success && response.data) {
        const newTimetable: Timetable = { 
          ...tt, // Include the input data!
          ...response.data, // Overwrite with any server-provided fields (like tid)
          tid: response.data?.tid || Math.max(0, ...timetables.map(t => t.tid)) + 1,
          created_at: response.data?.created_at || new Date().toISOString()
        };
        setTimetables(prev => [...prev, newTimetable]);
        return true;
      }
      throw new Error(response.message || 'Failed to create timetable');
    } catch (error) {
      console.error('Error adding timetable:', error);
      // Log the full error object for debugging
      console.log('Failed entry data:', JSON.stringify(tt, null, 2));
      setError(error instanceof Error ? error.message : 'Failed to add timetable');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateTimetable = async (tt: Timetable): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.updateTimetable({
        ...tt,
        uid: tt.uid,
        batch: tt.batch || '',
        room_number: tt.room_number || '',
        lab_group_id: tt.lab_group_id || ''
      });
      if (response.success) {
        setTimetables(prev => 
          prev.map(t => t.tid === tt.tid ? { ...tt, ...response.data } : t)
        );
        return true;
      }
      throw new Error(response.message || 'Failed to update timetable');
    } catch (error) {
      console.error('Error updating timetable:', error);
      setError(error instanceof Error ? error.message : 'Failed to update timetable');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteTimetable = async (tid: number): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.deleteTimetable(tid);
      if (response.success) {
        setTimetables(prev => prev.filter(t => t.tid !== tid));
        return true;
      }
      throw new Error(response.message || 'Failed to delete timetable');
    } catch (error) {
      console.error('Error deleting timetable:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete timetable');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Attendance functions
  const loadAttendance = async () => {
    try {
      const response = await apiService.getAttendance();
      if (response.success && Array.isArray(response.data)) {
        setAttendance(response.data);
      } else {
        throw new Error(response.message || 'Failed to load attendance: Invalid response format');
      }
    } catch (error) {
      console.error('Error loading attendance:', error);
      throw error instanceof Error ? error : new Error('Failed to load attendance');
    }
  };

  return (
    <DataContext.Provider
      value={{
        departments,
        divisions,
        batches,
        classes,
        subjects,
        users,
        semesters,
        timetables,
        attendance,
        loading,
        error,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addDivision,
        updateDivision,
        deleteDivision,
        getDivisionsByDepartment,
        addBatch,
        updateBatch,
        deleteBatch,
        getBatchesByClass,
        addClass,
        updateClass,
        deleteClass,
        addSubject,
        updateSubject,
        deleteSubject,
        addUser,
        updateUser,
        deleteUser,
        addSemester,
        updateSemester,
        deleteSemester,
        setActiveSemester,
        addTimetable,
        updateTimetable,
        deleteTimetable,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};