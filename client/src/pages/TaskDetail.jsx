import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { FiArrowLeft, FiTrash2, FiSave } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const TaskDetail = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await api.get(`/tasks/${taskId}`);
        setTask(data);
        setFormData(data);
      } catch (error) {
        toast.error('Failed to load task');
        navigate(-1);
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [taskId, navigate]);

  const handleUpdate = async () => {
    try {
      const { data } = await api.patch(`/tasks/${taskId}`, formData);
      setTask(data);
      setEditMode(false);
      toast.success('Task updated');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.delete(`/tasks/${taskId}`);
        toast.success('Task deleted');
        navigate(-1);
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!task) return <div className="p-6">Task not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
          <FiArrowLeft className="mr-2" /> Back
        </button>
        <div className="flex space-x-3">
          {(user.role === 'admin' || user._id === task.createdBy._id || user._id === task.assignedTo?._id) && (
             <button onClick={() => setEditMode(!editMode)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200">
               {editMode ? 'Cancel' : 'Edit'}
             </button>
          )}
          {user.role === 'admin' && (
             <button onClick={handleDelete} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center">
               <FiTrash2 className="mr-2" /> Delete
             </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        {editMode ? (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2 px-3 dark:bg-gray-700 dark:text-white border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2 px-3 dark:bg-gray-700 dark:text-white border" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2 px-3 dark:bg-gray-700 dark:text-white border">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-primary-500 focus:ring-primary-500 py-2 px-3 dark:bg-gray-700 dark:text-white border">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <button onClick={handleUpdate} className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium flex items-center hover:bg-primary-700">
              <FiSave className="mr-2" /> Save Changes
            </button>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-start mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{task.title}</h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${task.status === 'done' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                {task.status.replace('-', ' ')}
              </span>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap mb-8 text-lg">{task.description}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Priority</p>
                <p className="font-medium text-gray-900 dark:text-white capitalize">{task.priority}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Due Date</p>
                <p className="font-medium text-gray-900 dark:text-white">{task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : 'No due date'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Assigned To</p>
                <div className="flex items-center">
                  {task.assignedTo ? (
                    <>
                      <img src={task.assignedTo.avatar} alt={task.assignedTo.name} className="w-6 h-6 rounded-full mr-2" />
                      <span className="font-medium text-gray-900 dark:text-white">{task.assignedTo.name}</span>
                    </>
                  ) : (
                    <span className="text-gray-500 italic">Unassigned</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Created By</p>
                <div className="flex items-center">
                  <img src={task.createdBy.avatar} alt={task.createdBy.name} className="w-6 h-6 rounded-full mr-2" />
                  <span className="font-medium text-gray-900 dark:text-white">{task.createdBy.name}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetail;
