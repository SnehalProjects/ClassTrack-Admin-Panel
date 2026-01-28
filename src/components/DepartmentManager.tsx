import React, { useState } from 'react';
import { useData, Department } from '../contexts/DataContext';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import { Modal } from './common/Modal';

export const DepartmentManager: React.FC = () => {
  const { departments, addDepartment, updateDepartment, deleteDepartment } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [formData, setFormData] = useState({ d_name: '', has_divisions: true });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingDept) {
        if (editingDept.did) {
            await updateDepartment({ ...editingDept, d_name: formData.d_name, has_divisions: formData.has_divisions });
        }
    } else {
      await addDepartment({ d_name: formData.d_name, has_divisions: formData.has_divisions });
    }
    
    closeModal();
  };

  const openModal = (dept?: Department) => {
    if (dept) {
      setEditingDept(dept);
      setFormData({ d_name: dept.d_name, has_divisions: Boolean(dept.has_divisions) });
    } else {
      setEditingDept(null);
      setFormData({ d_name: '', has_divisions: true });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDept(null);
    setFormData({ d_name: '', has_divisions: true });
  };

  const handleDelete = async (did: number) => {
    if (window.confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
      await deleteDepartment(did);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Departments</h1>
          <p className="text-gray-600">Manage departments and their settings</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Department
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">ID</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Department Name</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Has Divisions</th>
                <th className="text-right py-4 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {departments.map((dept) => (
                <tr key={dept.did} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900">{dept.did}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Building2 className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium text-gray-900">{dept.d_name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      dept.has_divisions ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {dept.has_divisions ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openModal(dept)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => dept.did !== undefined && handleDelete(dept.did)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {departments.length === 0 && (
                <tr>
                    <td colSpan={4} className="py-8 text-center text-gray-500">
                        No departments found. Create one to get started.
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingDept ? 'Edit Department' : 'Add New Department'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="d_name" className="block text-sm font-medium text-gray-700 mb-2">
              Department Name
            </label>
            <input
              type="text"
              id="d_name"
              value={formData.d_name}
              onChange={(e) => setFormData({ ...formData, d_name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter department name"
              required
            />
          </div>
          <div>
            <label className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={formData.has_divisions}
                onChange={(e) => setFormData({ ...formData, has_divisions: e.target.checked })}
                disabled={!!editingDept} // Disable changing after creation as per original logic
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Has Divisions</span>
            </label>
            {editingDept && (
              <p className="mt-1 text-xs text-gray-500">
                Cannot change structure after creation.
              </p>
            )}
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
              {editingDept ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};