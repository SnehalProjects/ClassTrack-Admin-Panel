import React, { useState } from 'react';
import { useData, Subject } from '../contexts/DataContext';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';
import { Modal } from './common/Modal';

export const SubjectManager: React.FC = () => {
  const { subjects, departments, semesters, addSubject, updateSubject, deleteSubject } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [formData, setFormData] = useState({ s_name: '', subject_code: '', did: 0, semid: 0 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate semid
    if (!formData.semid || formData.semid === 0) {
      alert("Please select a semester");
      return;
    }

    if (editingSubject) {
      updateSubject({ 
        ...editingSubject, 
        s_name: formData.s_name,
        subject_code: formData.subject_code,
        did: Number(formData.did),
        semid: Number(formData.semid)
      });
    } else {
      addSubject({ 
        s_name: formData.s_name,
        subject_code: formData.subject_code,
        did: Number(formData.did),
        semid: Number(formData.semid)
      });
    }
    
    closeModal();
  };

  const openModal = (subject?: Subject) => {
    const activeSemester = semesters.find(s => s.active_status);
    const defaultSemId = activeSemester ? activeSemester.semid : (semesters[0]?.semid || 0);
    const defaultDeptId = departments[0]?.did || 0;

    if (subject) {
      setEditingSubject(subject);
      setFormData({ 
        s_name: subject.s_name,
        subject_code: subject.subject_code || '',
        did: subject.did || defaultDeptId,
        semid: subject.semid || defaultSemId
      });
    } else {
      setEditingSubject(null);
      setFormData({ 
        s_name: '',
        subject_code: '',
        did: defaultDeptId,
        semid: defaultSemId
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSubject(null);
    setFormData({ s_name: '', subject_code: '', did: 0, semid: 0 });
  };

  const handleDelete = (sid: number) => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      deleteSubject(sid);
    }
  };

  const getDepartmentName = (did: number) => {
    const dept = departments.find(d => d.did === did);
    return dept ? dept.d_name : 'Unknown';
  };

  const getSemesterName = (semid?: number) => {
    if (!semid) return '-';
    const sem = semesters.find(s => s.semid === semid);
    return sem ? `Sem ${sem.semester_number} (${sem.year})` : '-';
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Subject Management</h1>
          <p className="text-gray-600">Manage subjects taught in the institution</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Subject
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Code</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Subject Name</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Department</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Semester</th>
                <th className="text-right py-4 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {subjects.map((subject) => (
                <tr key={subject.sid} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900 font-medium">{subject.subject_code}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                        <BookOpen className="w-5 h-5 text-purple-600" />
                      </div>
                      <span className="font-medium text-gray-900">{subject.s_name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">
                    {subject.department_name || getDepartmentName(subject.did)}
                  </td>
                  <td className="py-4 px-6 text-gray-600">{getSemesterName(subject.semid)}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openModal(subject)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(subject.sid)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="subject_code" className="block text-sm font-medium text-gray-700 mb-2">
              Subject Code
            </label>
            <input
              type="text"
              id="subject_code"
              value={formData.subject_code}
              onChange={(e) => setFormData({ ...formData, subject_code: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter subject code (e.g., MAT101)"
              required
            />
          </div>

          <div>
            <label htmlFor="s_name" className="block text-sm font-medium text-gray-700 mb-2">
              Subject Name
            </label>
            <input
              type="text"
              id="s_name"
              value={formData.s_name}
              onChange={(e) => setFormData({ ...formData, s_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter subject name"
              required
            />
          </div>

          <div>
            <label htmlFor="did" className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              id="did"
              value={formData.did}
              onChange={(e) => setFormData({ ...formData, did: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {departments.map((dept) => (
                <option key={dept.did} value={dept.did}>
                  {dept.d_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="semid" className="block text-sm font-medium text-gray-700 mb-2">
              Semester (Required - Determines Filtering)
            </label>
            <select
              id="semid"
              value={formData.semid}
              onChange={(e) => setFormData({ ...formData, semid: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value={0}>Select Semester</option>
              {semesters.map((sem) => (
                <option key={sem.semid} value={sem.semid}>
                  Semester {sem.semester_number} ({sem.year}) {sem.active_status ? '(Active)' : ''}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Subjects will be filtered by this semester in the timetable view.
            </p>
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
              {editingSubject ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};