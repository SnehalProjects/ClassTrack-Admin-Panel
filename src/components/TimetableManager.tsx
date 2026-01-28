import React, { useState, useMemo } from 'react';
import { useData, Timetable } from '../contexts/DataContext';
import { Plus, Edit, Trash2, Clock, Calendar, Filter, CheckCircle } from 'lucide-react';
import { Modal } from './common/Modal';
import { TimetableGrid } from './TimetableGrid';

export const TimetableManager: React.FC = () => {
  const { timetables, semesters, classes, subjects, addTimetable, updateTimetable, deleteTimetable, departments } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTimetable, setEditingTimetable] = useState<Timetable | null>(null);
  const [formData, setFormData] = useState({
    semid: 0,
    cid: 0,
    sid: 0,
    batch: '',
    room_number: '',
    day_of_week: 'Monday' as 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday',
    time_start: '',
    time_end: ''
  });

  const activeSemester = semesters.find(s => s.active_status);

  // View Filter States
  const [viewFilterSemId, setViewFilterSemId] = useState<number>(0);
  const [viewFilterCid, setViewFilterCid] = useState<number>(0);

  // Set default view filter to active semester on load


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.semid || !formData.cid || !formData.sid) {
      alert("Please select Semester, Class, and Subject.");
      return;
    }

    if (editingTimetable) {
      updateTimetable({ 
        ...editingTimetable, 
        ...formData, 
        semid: Number(formData.semid),
        cid: Number(formData.cid),
        sid: Number(formData.sid)
      });
    } else {
      addTimetable({ 
        ...formData, 
        semid: Number(formData.semid),
        cid: Number(formData.cid),
        sid: Number(formData.sid)
      });
    }
    
    closeModal();
  };

  const openModal = (timetable?: Timetable) => {
    if (timetable) {
      setEditingTimetable(timetable);
      setFormData({
        semid: timetable.semid,
        cid: timetable.cid,
        sid: timetable.sid,
        batch: timetable.batch,
        room_number: timetable.room_number,
        day_of_week: timetable.day_of_week,
        time_start: timetable.time_start,
        time_end: timetable.time_end
      });
    } else {
      setEditingTimetable(null);
      // Default to view filters or active semester
      const activeSemester = semesters.find(s => s.active_status);
      const defaultSemId = viewFilterSemId || activeSemester?.semid || 0;
      
      setFormData({
        semid: defaultSemId,
        cid: 0,
        sid: 0,
        batch: '',
        room_number: '',
        day_of_week: 'Monday',
        time_start: '',
        time_end: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTimetable(null);
    setFormData({
      semid: 0,
      cid: 0,
      sid: 0,
      batch: '',
      room_number: '',
      day_of_week: 'Monday',
      time_start: '',
      time_end: ''
    });
  };

  const handleDelete = (tid: number) => {
    if (window.confirm('Are you sure you want to delete this timetable entry?')) {
      deleteTimetable(tid);
    }
  };

  // Helper functions for display
  const getSemesterInfo = (semid: number) => {
    const semester = semesters.find(s => s.semid === semid);
    return semester ? `Sem ${semester.semester_number} (${semester.year})` : 'Unknown';
  };

  const getClassInfo = (cid: number) => {
    const classItem = classes.find(c => c.cid === cid);
    if (!classItem) return 'Unknown';
    const department = departments.find(d => d.did === classItem.did);
    return `${classItem.division} (${department?.d_name || '-'})`;
  };

  const getSubjectName = (sid: number) => {
    return subjects.find(s => s.sid === sid)?.s_name || 'Unknown';
  };

  const formatTime = (time: string) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours, 10);
    const m = parseInt(minutes, 10);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m < 10 ? '0' + m : m} ${ampm}`;
  };

  // Filtering Logic for Table
  const filteredTimetables = useMemo(() => {
    return timetables.filter(item => {
      if (viewFilterSemId && item.semid !== viewFilterSemId) return false;
      if (viewFilterCid && item.cid !== viewFilterCid) return false;
      return true;
    });
  }, [timetables, viewFilterSemId, viewFilterCid]);

  const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const sortedTimetables = [...filteredTimetables].sort((a, b) => {
    const dayCompare = dayOrder.indexOf(a.day_of_week) - dayOrder.indexOf(b.day_of_week);
    if (dayCompare !== 0) return dayCompare;
    return a.time_start.localeCompare(b.time_start);
  });

  // Modal Dropdown Logic - Cascading
  const modalClasses = useMemo(() => {
    if (!formData.semid) return [];
    return classes.filter(c => c.semid === formData.semid);
  }, [classes, formData.semid]);

  const modalSubjects = useMemo(() => {
    if (!formData.semid) return [];
    // Ideally user should pick items from the same semester
    return subjects.filter(s => s.semid === formData.semid);
  }, [subjects, formData.semid]);

  // View State
  const [isGridMode, setIsGridMode] = useState(false);

  // Toggle to Grid Mode handler
  const handleAddEntryClick = () => {
    setIsGridMode(true);
    // Optionally reset filters if you want a fresh start, or keep them
    if (viewFilterSemId === 0) {
        // Maybe default to active semester?
        const active = semesters.find(s => s.active_status);
        if (active) setViewFilterSemId(active.semid);
    }
  };

  const handleBackToList = () => {
    setIsGridMode(false);
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Timetable Management</h1>
          <p className="text-gray-600">Manage class schedules and time slots</p>
          {activeSemester && (
            <div className="flex items-center mt-2 text-sm text-blue-600">
              <Calendar className="w-4 h-4 mr-2" />
              Active Session: {activeSemester.semester_number % 2 === 0 ? 'Even' : 'Odd'} Semesters ({activeSemester.year})
            </div>
          )}
        </div>
        
        {!isGridMode ? (
            <button
            onClick={handleAddEntryClick}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
            >
            <Plus className="w-5 h-5 mr-2" />
            Add / Manage Timetable
            </button>
        ) : (
             <button
            onClick={handleBackToList}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center"
            >
            Back to List View
            </button>
        )}
      </div>

      {isGridMode ? (
        <div className="animate-fade-in">
             {/* Grid Mode Header / Filters */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Edit Timetable</h2>
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[200px]">
                         <label className="block text-sm font-medium text-gray-700 mb-1">Select Semester</label>
                        <select
                        value={viewFilterSemId}
                        onChange={(e) => {
                            setViewFilterSemId(Number(e.target.value));
                            setViewFilterCid(0); // Reset class when sem changes
                        }}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                        <option value={0}>Select Semester</option>
                        {semesters.map(sem => (
                            <option key={sem.semid} value={sem.semid}>
                            Semester {sem.semester_number} ({sem.year}) {sem.active_status ? '(Active)' : ''}
                            </option>
                        ))}
                        </select>
                    </div>

                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Class</label>
                        <select
                        value={viewFilterCid}
                        onChange={(e) => setViewFilterCid(Number(e.target.value))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        disabled={viewFilterSemId === 0}
                        >
                        <option value={0}>Select Class</option>
                        {classes
                            .filter(c => viewFilterSemId === 0 || c.semid === viewFilterSemId)
                            .map(cls => (
                            <option key={cls.cid} value={cls.cid}>
                            {cls.division} - {departments.find(d => d.did === cls.did)?.d_name}
                            </option>
                        ))}
                        </select>
                    </div>
                </div>
            </div>
            
            {viewFilterSemId !== 0 && viewFilterCid !== 0 ? (
                 <TimetableGrid 
                    semid={viewFilterSemId} 
                    cid={viewFilterCid} 
                    onFinish={handleBackToList}
                 />
            ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Edit className="w-6 h-6 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">Select a Class to Edit</h3>
                    <p className="text-gray-500 max-w-sm mx-auto mt-2">
                        Please select a Semester and Class above to load the timetable grid.
                    </p>
                </div>
            )}
        </div>
      ) : (
      <>
      {/* View Filters for List Mode */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center text-gray-700 font-medium">
          <Filter className="w-4 h-4 mr-2" />
          Filter List:
        </div>
        
        <select
          value={viewFilterSemId}
          onChange={(e) => setViewFilterSemId(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value={0}>All Semesters</option>
          {semesters.map(sem => (
            <option key={sem.semid} value={sem.semid}>
              Semester {sem.semester_number} ({sem.year}) {sem.active_status ? '(Active)' : ''}
            </option>
          ))}
        </select>

        <select
          value={viewFilterCid}
          onChange={(e) => setViewFilterCid(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none min-w-[200px]"
          disabled={viewFilterSemId === 0}
        >
          <option value={0}>All Classes</option>
          {classes
            .filter(c => viewFilterSemId === 0 || c.semid === viewFilterSemId)
            .map(cls => (
            <option key={cls.cid} value={cls.cid}>
               {cls.division} - {departments.find(d => d.did === cls.did)?.d_name}
            </option>
          ))}
        </select>

        {(viewFilterSemId !== 0 || viewFilterCid !== 0) && (
          <button 
            onClick={() => { setViewFilterSemId(0); setViewFilterCid(0); }}
            className="text-sm text-red-600 hover:text-red-800 underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">ID</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Semester</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Class</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Subject</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Faculty</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Batch / Room</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Day & Time</th>
                <th className="text-right py-4 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {sortedTimetables.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-500">
                    No timetable entries found. Check your filters or add a new entry.
                  </td>
                </tr>
              ) : (
                sortedTimetables.map((timetable) => (
                <tr key={timetable.tid} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900">{timetable.tid}</td>
                  <td className="py-4 px-6 text-gray-600">{getSemesterInfo(timetable.semid)}</td>
                  <td className="py-4 px-6 text-gray-600">{getClassInfo(timetable.cid)}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                        <Clock className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="font-medium text-gray-900">{getSubjectName(timetable.sid)}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">{timetable.faculty_name || '-'}</td>
                  <td className="py-4 px-6 text-gray-600">
                    {timetable.batch ? (
                      <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 w-fit">
                            {timetable.batch}
                          </span>
                          {timetable.room_number && (
                            <span className="text-xs text-gray-500">Room: {timetable.room_number}</span>
                          )}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 w-fit">
                            Whole Class
                          </span>
                          {timetable.room_number && (
                            <span className="text-xs text-gray-500">Room: {timetable.room_number}</span>
                          )}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <div className="font-medium text-gray-900">{timetable.day_of_week}</div>
                      <div className="text-sm text-gray-600">
                        {formatTime(timetable.time_start)} - {formatTime(timetable.time_end)}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openModal(timetable)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(timetable.tid)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}


      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingTimetable ? 'Edit Timetable Entry' : 'Add New Timetable Entry'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Semester Selection */}
          <div>
            <label htmlFor="semid" className="block text-sm font-medium text-gray-700 mb-2">
              Semester
            </label>
            <select
              id="semid"
              value={formData.semid}
              onChange={(e) => {
                const newSemId = Number(e.target.value);
                setFormData({ 
                  ...formData, 
                  semid: newSemId,
                  cid: 0, // Reset dependent fields
                  sid: 0
                });
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value={0}>Select Semester</option>
              {semesters.map((sem) => (
                <option key={sem.semid} value={sem.semid}>
                  {sem.semester_number} ({sem.year}) {sem.active_status && '(Active)'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="cid" className="block text-sm font-medium text-gray-700 mb-2">
                Class
              </label>
              <select
                id="cid"
                value={formData.cid}
                onChange={(e) => setFormData({ ...formData, cid: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!formData.semid}
              >
                <option value={0}>Select Class</option>
                {modalClasses.map((cls) => (
                  <option key={cls.cid} value={cls.cid}>
                    {cls.division}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sid" className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>
              <select
                id="sid"
                value={formData.sid}
                onChange={(e) => setFormData({ ...formData, sid: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!formData.semid}
              >
                <option value={0}>Select Subject</option>
                {modalSubjects.map((subj) => (
                  <option key={subj.sid} value={subj.sid}>
                    {subj.s_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="batch" className="block text-sm font-medium text-gray-700 mb-2">
                Batch (Optional)
                </label>
                <div className="space-y-2">
                <input
                    type="text"
                    id="batch"
                    value={formData.batch}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Batch A"
                />
                <p className="text-xs text-gray-500">Leave empty for "Whole Class"</p>
                </div>
            </div>
            <div>
                <label htmlFor="room_number" className="block text-sm font-medium text-gray-700 mb-2">
                Room No. (Optional)
                </label>
                <input
                    type="text"
                    id="room_number"
                    value={formData.room_number}
                    onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 201"
                />
            </div>
          </div>
          <div>
            <label htmlFor="day_of_week" className="block text-sm font-medium text-gray-700 mb-2">
              Day of Week
            </label>
            <select
              id="day_of_week"
              value={formData.day_of_week}
              onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
              <option value="Saturday">Saturday</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="time_start" className="block text-sm font-medium text-gray-700 mb-2">
                Start Time
              </label>
              <input
                type="time"
                id="time_start"
                value={formData.time_start}
                onChange={(e) => setFormData({ ...formData, time_start: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label htmlFor="time_end" className="block text-sm font-medium text-gray-700 mb-2">
                End Time
              </label>
              <input
                type="time"
                id="time_end"
                value={formData.time_end}
                onChange={(e) => setFormData({ ...formData, time_end: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {editingTimetable ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};