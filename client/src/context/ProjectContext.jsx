import React, { createContext, useState, useContext, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const ProjectContext = createContext();

export const useProject = () => useContext(ProjectContext);

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProjectDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const { data: projectData } = await api.get(`/projects/${id}`);
      setCurrentProject(projectData);
      const { data: taskData } = await api.get(`/projects/${id}/tasks`);
      setTasks(taskData);
    } catch (error) {
      toast.error('Failed to fetch project details');
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = async (projectData) => {
    try {
      const { data } = await api.post('/projects', projectData);
      setProjects([...projects, data]);
      toast.success('Project created');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create project');
      throw error;
    }
  };

  const createTask = async (projectId, taskData) => {
    try {
      const { data } = await api.post(`/projects/${projectId}/tasks`, taskData);
      setTasks([...tasks, data]);
      toast.success('Task created');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
      throw error;
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    // Optimistic update
    setTasks(currentTasks => 
      currentTasks.map(t => t._id === taskId ? { ...t, status } : t)
    );
    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
    } catch (error) {
      toast.error('Failed to update task status');
      // Revert optimistic update? For simplicity, we just refetch
      fetchProjectDetails(currentProject._id);
    }
  };

  return (
    <ProjectContext.Provider value={{
      projects, currentProject, tasks, loading,
      fetchProjects, fetchProjectDetails, createProject, createTask, updateTaskStatus, setTasks
    }}>
      {children}
    </ProjectContext.Provider>
  );
};
