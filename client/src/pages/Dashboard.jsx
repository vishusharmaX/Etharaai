import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserTasks = async () => {
      try {
        // Fetch all projects to find tasks assigned to user
        const { data: projects } = await api.get('/projects');
        let allTasks = [];
        for (const project of projects) {
            try {
                const { data: projectTasks } = await api.get(`/projects/${project._id}/tasks`);
                allTasks = [...allTasks, ...projectTasks];
            } catch (e) {
                // Ignore if not member
            }
        }
        // Filter tasks assigned to current user
        const userTasks = allTasks.filter(t => t.assignedTo?._id === user._id);
        setTasks(userTasks);
      } catch (error) {
        console.error('Failed to fetch tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserTasks();
  }, [user]);

  const stats = {
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    total: tasks.length,
    overdue: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'done').length
  };

  if (loading) {
    return <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
        {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>)}
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user.name} 👋</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Here is what's happening with your tasks today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <FiClock size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Assigned</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
              <FiClock size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">In Progress</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
              <FiCheckCircle size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Completed</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.done}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <FiAlertCircle size={24} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Overdue</p>
              <h3 className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overall Progress</h3>
        <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex">
          <div style={{ width: `${(stats.done / (stats.total || 1)) * 100}%` }} className="bg-green-500 h-full"></div>
          <div style={{ width: `${(stats.inProgress / (stats.total || 1)) * 100}%` }} className="bg-yellow-500 h-full"></div>
          <div style={{ width: `${(stats.todo / (stats.total || 1)) * 100}%` }} className="bg-blue-500 h-full"></div>
        </div>
        <div className="flex space-x-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div> Done</div>
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div> In Progress</div>
          <div className="flex items-center"><div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div> To Do</div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Tasks</h3>
          <Link to="/projects" className="text-sm font-medium text-primary-600 hover:text-primary-500">View all projects</Link>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {tasks.slice(0, 5).map(task => (
            <div key={task._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{task.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{task.project?.name || 'Project'}</p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                task.status === 'done' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                task.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
              }`}>
                {task.status.replace('-', ' ')}
              </span>
            </div>
          ))}
          {tasks.length === 0 && (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">No tasks assigned to you yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
