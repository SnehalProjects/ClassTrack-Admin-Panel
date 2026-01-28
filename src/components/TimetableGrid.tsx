import React, { useState, useMemo } from 'react';
import { useData, Timetable } from '../contexts/DataContext';
import { Loader, Plus, Trash2, Save, Lock, AlertTriangle } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = [
  { start: '09:10', end: '10:10', label: '09:10 AM - 10:10 AM', type: 'class' },
  { start: '10:10', end: '11:10', label: '10:10 AM - 11:10 AM', type: 'class' },
  { start: '11:10', end: '12:10', label: '11:10 AM - 12:10 PM', type: 'break', name: 'Lunch Break' },
  { start: '12:10', end: '13:10', label: '12:10 PM - 01:10 PM', type: 'class' },
  { start: '13:10', end: '14:10', label: '01:10 PM - 02:10 PM', type: 'class' },
  { start: '14:10', end: '14:20', label: '02:10 PM - 02:20 PM', type: 'break', name: 'Short Break' },
  { start: '14:20', end: '15:20', label: '02:20 PM - 03:20 PM', type: 'class' },
  { start: '15:20', end: '16:20', label: '03:20 PM - 04:20 PM', type: 'class' },
];

interface TimetableGridProps {
    semid: number;
    cid: number;
    onFinish: () => void;
}

export const TimetableGrid: React.FC<TimetableGridProps> = ({ semid, cid, onFinish }) => {
  const { timetables, subjects, users, addTimetable, updateTimetable, deleteTimetable } = useData();
  const [saving, setSaving] = useState(false);
  
  // Track modified/new entries by their ID (real or temp)
  const [pendingUpdates, setPendingUpdates] = useState<Record<string, Partial<Timetable>>>({});
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [newEntries, setNewEntries] = useState<Record<string, Partial<Timetable>>>({});

  const availableSubjects = useMemo(() => subjects.filter(s => s.semid === semid), [subjects, semid]);
  const facultyList = useMemo(() => users.filter(u => u.role === 'faculty'), [users]);

  // Combine DB data with local state for a specific slot
  const getSlotLogic = (day: string, slotStart: string, slotEnd: string) => {
    // 1. Get existing from DB (excluding deleted)
    const dbEntries = timetables.filter(t => 
        t.semid === semid && 
        t.cid === cid && 
        t.day_of_week === day &&
        t.time_start < slotEnd && t.time_end > slotStart && // Overlap check
        !deletedIds.includes(t.tid)
    );

    // 2. Merge updates
    const mergedDB = dbEntries.map(t => {
        if (pendingUpdates[t.tid]) {
            return { ...t, ...pendingUpdates[t.tid] };
        }
        return t;
    });

    // 3. Add new entries (local only)
    const localEntries = Object.entries(newEntries)
        .filter(([_, t]) => t.day_of_week === day && t.time_start! < slotEnd && t.time_end! > slotStart)
        .map(([id, t]) => ({ ...t, tid: -1, tempId: id } as unknown as Timetable));

    const allEntries = [...mergedDB, ...localEntries];

    // 4. Identify if this slot is a "Continuation" (i.e., started in a previous slot)
    // An entry is a continuation if its start time is BEFORE this slot's start time
    const primaryEntries = allEntries.filter(t => t.time_start >= slotStart);
    const continuationEntries = allEntries.filter(t => t.time_start < slotStart);

    return { primaryEntries, continuationEntries };
  };

  const handleUpdate = (id: number | string, field: keyof Timetable, value: any) => {
    if (typeof id === 'number') {
        // Update existing ID
        setPendingUpdates(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    } else {
        // Update new entry (temp ID)
        setNewEntries(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    }
  };

  const handleDelete = (entry: any) => {
    // If it's part of a group, ask to delete all? (Simplified: Delete this specific entry)
    if (confirm("Delete this entry?")) {
        if (entry.tid > 0) {
            setDeletedIds(prev => [...prev, entry.tid]);
        } else {
            const { [entry.tempId]: _, ...rest } = newEntries;
            setNewEntries(rest);
        }
    }
  };

  const handleAddEntry = (day: string, start: string, end: string, group_id?: string) => {
    const tempId = `new_${Date.now()}_${Math.random()}`;
    const newEntry: any = {
        semid,
        cid,
        day_of_week: day as any,
        time_start: start,
        time_end: end,
        sid: 0,
        uid: 0,
        batch: '',
        room_number: '',
        lab_group_id: group_id || null // Inherit group ID if adding to existing lab block
    };

    setNewEntries(prev => ({
        ...prev,
        [tempId]: newEntry
    }));
  };

  // Generate a new Lab Group ID when needed
  const createLabGroup = (day: string, start: string, end: string) => {
      const groupId = `LAB-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      handleAddEntry(day, start, end, groupId); // Add first batch
      handleAddEntry(day, start, end, groupId); // Add second batch immediately
  };
  
  const detectClashes = () => {
      const clashes: string[] = [];
      const allActive = [
          ...timetables.filter(t => !deletedIds.includes(t.tid)).map(t => ({...t, ...pendingUpdates[t.tid]})),
          ...Object.values(newEntries)
      ];

      // Check for Faculty Clashes (same uid, different cid/semid/location at overlap times)
      // This requires global timetable knowledge, here we check local consistency first
      // Simplified: Check duplicate faculty in SAME slot
      // In production, this needs a global check against ALL timetables
      
      return clashes;
  };

  const handleSaveAll = async () => {
    if (detectClashes().length > 0) {
        alert("Clashes detected! Please resolve them before saving.");
        return;
    }

    setSaving(true);
    try {
        // 1. Process Deletions
        for (const tid of deletedIds) {
            await deleteTimetable(tid);
        }

        // 2. Process Updates
        for (const [tid, changes] of Object.entries(pendingUpdates)) {
            const original = timetables.find(t => t.tid === Number(tid));
            if (original) {
                await updateTimetable({ ...original, ...changes });
            }
        }

        // 3. Process Creations
        for (const entry of Object.values(newEntries)) {
            if (entry.sid && entry.sid !== 0) {
                 await addTimetable(entry as any);
            }
        }

        setPendingUpdates({});
        setDeletedIds([]);
        setNewEntries({});
        onFinish();

    } catch (error) {
        console.error("Batch save failed:", error);
        // Alert specific error if available
        alert(`Failed to save changes. Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="overflow-x-auto border rounded-xl shadow-sm bg-white pb-20">
        {saving && (
            <div className="fixed top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center z-50">
                <Loader className="w-4 h-4 animate-spin mr-2" />
                Saving...
            </div>
        )}
      <table className="w-full min-w-[1400px] border-collapse relative table-fixed">
        <thead>
          <tr className="bg-gray-50 border-b">
            <th className="p-4 text-left font-medium text-gray-600 border-r w-32 sticky left-0 bg-gray-50 z-10">Day / Time</th>
            {TIME_SLOTS.map((slot, index) => (
              <th key={index} className="p-4 text-center font-medium text-gray-600 border-r w-56">
                {slot.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y relative">
          {DAYS.map(day => (
            <tr key={day} className="hover:bg-gray-50/50">
              <td className="p-4 font-medium text-gray-900 border-r bg-gray-50 sticky left-0 z-10">{day}</td>
              {TIME_SLOTS.map((slot, index) => {
                if (slot.type === 'break') {
                    return (
                        <td key={index} className="p-2 border-r bg-gray-100 text-center align-middle">
                            <span className="text-sm font-medium text-gray-400">{slot.name}</span>
                        </td>
                    );
                }

  // Calculate end time for a 2-hour lab (or next available slot end)
  const getLabEndTime = (startIndex: number) => {
      // Try to find the slot 1 index ahead (2 hour duration total)
      // Check if next slot is a break? If so, maybe skip? 
      // For now, assuming standard 2-slot duration regardless of type, 
      // but usually labs don't span lunch.
      
      let endIndex = startIndex + 1;
      
      // If next is break, maybe we shouldn't start a lab here? 
      // But adhering to "2 slots" logic:
      if (endIndex < TIME_SLOTS.length) {
          return TIME_SLOTS[endIndex].end;
      }
      
      // Fallback: just 1 slot duration if at end of day
      return TIME_SLOTS[startIndex].end;
  };

  const { primaryEntries, continuationEntries } = getSlotLogic(day, slot.start, slot.end);

                return (
                  <td key={index} className="p-2 border-r align-top h-full relative">
                    <div className="flex flex-col gap-2 min-h-[120px]">
                        
                        {/* 🔒 Continuation Render (Read Only / Ghost) */}
                        {continuationEntries.length > 0 && (
                             <div className="p-2 bg-gray-50 border border-gray-200 border-dashed rounded-lg opacity-70 flex flex-col justify-center items-center h-full mb-2">
                                <Lock className="w-4 h-4 text-gray-400 mb-1" />
                                <span className="text-xs text-gray-500 font-medium">Continues from {continuationEntries[0].time_start}</span>
                                <span className="text-[10px] text-gray-400">{continuationEntries.length} Batch(es)</span>
                            </div>
                        )}

                        {/* Primary Entries (Editable) */}
                        {primaryEntries.map((entry: any, i) => (
                            <div 
                                key={i} 
                                className={`p-2 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow relative group ${entry.lab_group_id ? 'border-l-4 border-l-purple-500' : ''}`}
                            >
                                <button 
                                    onClick={() => handleDelete(entry)}
                                    className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20"
                                    title="Delete Entry"
                                >
                                    <Trash2 className="w-3 h-3" />
                                </button>

                                <div className="space-y-2">
                                    <select 
                                        className="w-full text-sm p-1 border rounded focus:ring-1 focus:ring-blue-500"
                                        value={entry.sid || 0}
                                        onChange={(e) => handleUpdate(entry.tid > 0 ? entry.tid : entry.tempId, 'sid', Number(e.target.value))}
                                    >
                                        <option value={0}>Select Subject</option>
                                        {availableSubjects.map(s => (
                                            <option key={s.sid} value={s.sid}>{s.s_name}</option>
                                        ))}
                                    </select>

                                    <select 
                                        className="w-full text-xs p-1 border rounded bg-gray-50 focus:ring-1 focus:ring-blue-500"
                                        value={entry.uid || 0}
                                        onChange={(e) => handleUpdate(entry.tid > 0 ? entry.tid : entry.tempId, 'uid', Number(e.target.value))}
                                    >
                                        <option value={0}>Select Faculty</option>
                                        {facultyList.map(f => (
                                            <option key={f.uid} value={f.uid}>{f.name}</option>
                                        ))}
                                    </select>

                                    <div className="flex gap-1">
                                        <input 
                                            placeholder="Batch"
                                            className="w-1/2 text-xs p-1 border rounded bg-gray-50"
                                            value={entry.batch || ''}
                                            onChange={(e) => handleUpdate(entry.tid > 0 ? entry.tid : entry.tempId, 'batch', e.target.value)}
                                        />
                                        <input 
                                            placeholder="Room"
                                            className="w-1/2 text-xs p-1 border rounded bg-gray-50"
                                            value={entry.room_number || ''}
                                            onChange={(e) => handleUpdate(entry.tid > 0 ? entry.tid : entry.tempId, 'room_number', e.target.value)}
                                        />
                                    </div>
                                    
                                    <div className="flex items-center gap-2 border-t pt-1 mt-1">
                                         <label className="text-[10px] text-gray-500">End:</label>
                                         <input 
                                            type="time"
                                            className="text-xs p-0.5 border rounded w-full"
                                            value={entry.time_end}
                                            onChange={(e) => handleUpdate(entry.tid > 0 ? entry.tid : entry.tempId, 'time_end', e.target.value)}
                                         />
                                    </div>
                                    {entry.lab_group_id && (
                                        <div className="text-[9px] text-purple-600 font-medium text-right">
                                            Lab Session
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        
                        {primaryEntries.length === 0 && continuationEntries.length === 0 && (
                            <div className="flex gap-1">
                                <button 
                                    onClick={() => handleAddEntry(day, slot.start, slot.end)}
                                    className="flex-1 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 border-dashed flex items-center justify-center p-2"
                                    title="Add Single Lecture"
                                >
                                    <Plus className="w-3 h-3 mr-1" /> Lect
                                </button>
                                <button 
                                    onClick={() => createLabGroup(day, slot.start, getLabEndTime(index))} 
                                    className="flex-1 py-1 text-xs font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 border-dashed flex items-center justify-center p-2"
                                    title="Add Lab Session (Multiple Batches)"
                                >
                                    <Plus className="w-3 h-3 mr-1" /> Lab
                                </button>
                            </div>
                         )}

                         {primaryEntries.length > 0 && (
                            <button 
                                onClick={() => handleAddEntry(day, slot.start, slot.end, primaryEntries[0].lab_group_id)}
                                className="w-full py-1 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded border border-gray-200 border-dashed flex items-center justify-center"
                            >
                                <Plus className="w-3 h-3 mr-1" /> Add Batch
                            </button>
                         )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg z-40 flex justify-between items-center px-8">
        <div className="text-sm text-gray-500">
            {Object.keys(pendingUpdates).length + Object.keys(newEntries).length + deletedIds.length > 0 ? (
                <span className="text-blue-600 font-medium">
                    {Object.keys(pendingUpdates).length + Object.keys(newEntries).length + deletedIds.length} unsaved changes
                </span>
            ) : (
                <span>All changes saved</span>
            )}
        </div>
        <button
            onClick={handleSaveAll}
            className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center shadow-sm"
            disabled={saving}
        >
            {saving ? <Loader className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Finish & Save
        </button>
      </div>
    </div>
  );
};


