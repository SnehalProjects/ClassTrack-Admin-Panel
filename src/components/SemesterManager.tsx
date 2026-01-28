import React, { useState } from 'react';
import { useData, Semester } from '../contexts/DataContext';
import { Plus, Edit, Trash2, Calendar, CheckCircle, Circle } from 'lucide-react';
import { Modal } from './common/Modal';

export const SemesterManager: React.FC = () => {
  const { semesters, addSemester, updateSemester, deleteSemester, setActiveSemester, loading, error } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);
  const [formData, setFormData] = useState({
    semester_number: 1,
    year: new Date().getFullYear(),
    active_status: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      let success = false;
      
      if (editingSemester) {
        success = await updateSemester({ ...editingSemester, ...formData });
      } else {
        success = await addSemester(formData);
      }
      
      if (success) {
        closeModal();
      } else {
        setSubmitError('Failed to save semester. Please try again.');
      }
    } catch (err) {
      setSubmitError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (semester?: Semester) => {
    if (semester) {
      setEditingSemester(semester);
      setFormData({
        semester_number: semester.semester_number,
        year: semester.year,
        active_status: semester.active_status
      });
    } else {
      setEditingSemester(null);
      setFormData({
        semester_number: 1,
        year: new Date().getFullYear(),
        active_status: false
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingSemester(null);
    setFormData({ semester_number: 1, year: new Date().getFullYear(), active_status: false });
    setSubmitError(null);
  };

  const handleDelete = async (semid: number) => {
    if (window.confirm('Are you sure you want to delete this semester?')) {
      const success = await deleteSemester(semid);
      if (!success) {
        alert('Failed to delete semester. Please try again.');
      }
    }
  };

  const handleSetActive = async (semid: number) => {
    const success = await setActiveSemester(semid);
    if (!success) {
      alert('Failed to set active semester. Please try again.');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Semester Management</h1>
          <p className="text-gray-600">Manage semesters and set active semester for timetable</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Semester
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="text-red-600">
              <strong>Error:</strong> {error}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading semesters...</span>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">ID</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Semester</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Year</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Status</th>
                <th className="text-right py-4 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {semesters.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-6 text-center text-gray-500">
                    No semesters found. Add your first semester to get started.
                  </td>
                </tr>
              ) : (
                semesters.map((semester) => (
                <tr key={semester.semid} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900">{semester.semid}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium text-gray-900">Semester {semester.semester_number}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">{semester.year}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      {semester.active_status ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                          <span className="text-green-700 font-medium">Active</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-5 h-5 text-gray-400 mr-2" />
                          <span className="text-gray-600">Inactive</span>
                          <button
                            onClick={() => handleSetActive(semester.semid)}
                            className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                          >
                            Set Active
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openModal(semester)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(semester.semid)}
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
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingSemester ? 'Edit Semester' : 'Add New Semester'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Submit Error */}
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="text-red-600 text-sm">{submitError}</div>
            </div>
          )}
          
          <div>
            <label htmlFor="semester_number" className="block text-sm font-medium text-gray-700 mb-2">
              Semester Number
            </label>
            <input
              type="number"
              id="semester_number"
              value={formData.semester_number}
              onChange={(e) => setFormData({ ...formData, semester_number: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="1"
              max="8"
              required
            />
          </div>
          <div>
            <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-2">
              Year
            </label>
            <input
              type="number"
              id="year"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="2020"
              max="2030"
              required
            />
          </div>
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.active_status}
                onChange={(e) => setFormData({ ...formData, active_status: e.target.checked })}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Set as active semester</span>
            </label>
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              {isSubmitting ? 'Saving...' : (editingSemester ? 'Update' : 'Add')}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};