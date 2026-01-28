import React, { useState } from 'react';
import { useData, Class } from '../contexts/DataContext';
import { apiService } from '../services/api';
import { Plus, Edit, Trash2, GraduationCap } from 'lucide-react';
import { Modal } from './common/Modal';

export const ClassManager: React.FC = () => {
  const { classes, departments, semesters, addClass, updateClass, deleteClass } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formData, setFormData] = useState<{
    division: string;
    did: number;
    semid: number;
    strength: number;
    batches: { bid?: number; name: string; strength: number }[];
  }>({ 
    division: '', 
    did: 0, 
    semid: 0, 
    strength: 0,
    batches: [] 
  });

  const [newBatch, setNewBatch] = useState({ name: '', strength: 0 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate semid
    if (!formData.semid || formData.semid === 0) {
      alert("Please select a semester");
      return;
    }

    // Validate strength
    const totalBatchStrength = formData.batches.reduce((sum, b) => sum + b.strength, 0);
    if (totalBatchStrength > formData.strength) {
      alert(`Total strength of batches (${totalBatchStrength}) cannot exceed class strength (${formData.strength})`);
      return;
    }

    if (editingClass) {
      updateClass({ 
        ...editingClass, 
        division: formData.division, 
        did: Number(formData.did),
        semid: Number(formData.semid),
        strength: Number(formData.strength),
        batches: formData.batches
      });
    } else {
      addClass({ 
        division: formData.division, 
        did: Number(formData.did),
        semid: Number(formData.semid),
        strength: Number(formData.strength),
        batches: formData.batches
      });
    }
    
    closeModal();
  };

  const openModal = (classItem?: Class) => {
    const activeSemester = semesters.find(s => s.active_status);
    const defaultSemId = activeSemester ? activeSemester.semid : (semesters[0]?.semid || 0);
    const defaultDeptId = departments[0]?.did || 0;

    if (classItem) {
      setEditingClass(classItem);
      setFormData({ 
        division: classItem.division, 
        did: classItem.did, 
        semid: classItem.semid || defaultSemId,
        strength: classItem.strength || 0,
        batches: [] 
      });

      // Fetch batches for this class
      apiService.getBatches(classItem.cid).then(response => {
        if (response.success && response.data && Array.isArray(response.data)) {
          setFormData(prev => ({
            ...prev,
            batches: response.data!.map((b: any) => ({
              bid: b.bid,
              name: b.batch_name,
              strength: b.strength || 0
            }))
          }));
        }
      });
    } else {
      setEditingClass(null);
      setFormData({ 
        division: '', 
        did: defaultDeptId, 
        semid: defaultSemId,
        strength: 0,
        batches: [] 
      });
    }
    setNewBatch({ name: '', strength: 0 });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingClass(null);
    setFormData({ division: '', did: 0, semid: 0, strength: 0, batches: [] });
    setNewBatch({ name: '', strength: 0 });
  };

  const handleDelete = (cid: number) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      deleteClass(cid);
    }
  };

  const addBatchToForm = () => {
    if (newBatch.name.trim()) {
      setFormData({
        ...formData,
        batches: [...formData.batches, { name: newBatch.name.trim(), strength: newBatch.strength }]
      });
      setNewBatch({ name: '', strength: 0 });
    }
  };

  const removeBatchFromForm = (index: number) => {
    const newBatches = [...formData.batches];
    newBatches.splice(index, 1);
    setFormData({ ...formData, batches: newBatches });
  };

  const getDepartmentName = (did: number) => {
    return departments.find(d => d.did === did)?.d_name || 'Unknown';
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Class Management</h1>
          <p className="text-gray-600">Manage classes, their strength and departments</p>
        </div>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add Class
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-medium text-gray-900">ID</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Class Name</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Department</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Semester</th>
                <th className="text-left py-4 px-6 font-medium text-gray-900">Strength</th>
                <th className="text-right py-4 px-6 font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {classes.map((classItem) => (
                <tr key={classItem.cid} className="hover:bg-gray-50">
                  <td className="py-4 px-6 text-gray-900">{classItem.cid}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mr-3">
                        <GraduationCap className="w-5 h-5 text-emerald-600" />
                      </div>
                      <span className="font-medium text-gray-900">{classItem.division}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600">{getDepartmentName(classItem.did)}</td>
                  <td className="py-4 px-6 text-gray-600">{getSemesterName(classItem.semid)}</td>
                  <td className="py-4 px-6 text-gray-600">{classItem.strength || 0}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => openModal(classItem)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(classItem.cid)}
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
        title={editingClass ? 'Edit Class' : 'Add New Class'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="division" className="block text-sm font-medium text-gray-700 mb-2">
                Class Name
              </label>
              <input
                type="text"
                id="division"
                value={formData.division}
                onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 5CE1"
                required
              />
            </div>
            <div>
              <label htmlFor="strength" className="block text-sm font-medium text-gray-700 mb-2">
                Class Strength
              </label>
              <input
                type="number"
                id="strength"
                value={formData.strength}
                onChange={(e) => setFormData({ ...formData, strength: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 60"
                min="0"
              />
            </div>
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
              Semester (Required)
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
          </div>

           <div className="border-t pt-4 mt-2">
             <label className="block text-sm font-medium text-gray-700 mb-2">
               Batches
             </label>
             
             <div className="flex gap-2 mb-2">
               <input
                 type="text"
                 value={newBatch.name}
                 onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                 className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 placeholder="Batch Name (e.g. A)"
               />
               <input
                 type="number"
                 value={newBatch.strength}
                 onChange={(e) => setNewBatch({ ...newBatch, strength: Number(e.target.value) })}
                 className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 placeholder="Strength"
                 min="0"
               />
               <button
                 type="button"
                 onClick={addBatchToForm}
                 className="px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
               >
                 <Plus className="w-5 h-5" />
               </button>
             </div>

             {formData.batches.length > 0 && (
               <div className="bg-gray-50 rounded-lg p-2 space-y-2">
                 {formData.batches.map((batch, index) => (
                   <div key={index} className="flex justify-between items-center bg-white p-2 rounded border shadow-sm">
                     <span className="text-gray-900 font-medium">{batch.name}</span>
                     <div className="flex items-center gap-3">
                       <span className="text-sm text-gray-600">Str: {batch.strength}</span>
                       <button
                         type="button"
                         onClick={() => removeBatchFromForm(index)}
                         className="text-red-500 hover:text-red-700"
                       >
                         <Trash2 className="w-4 h-4" />
                       </button>
                     </div>
                   </div>
                 ))}
               </div>
             )}
             <p className="text-xs text-gray-500 mt-1">Add or edit batches. You can set strength for each.</p>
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
              {editingClass ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};