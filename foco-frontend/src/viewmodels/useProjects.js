import { useState, useCallback } from 'react';
import api from '../services/api';
import { createProject } from '../models/Project';

export const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      setProjects(res.data.map(createProject));
    } catch (err) {
      setError('Error al cargar proyectos');
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject_ = async (name, color) => {
    try {
      const res = await api.post('/projects', { name, color });
      setProjects(prev => [createProject(res.data), ...prev]);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message };
    }
  };

  const updateProject = async (id, name, color) => {
    try {
      const res = await api.put(`/projects/${id}`, { name, color });
      setProjects(prev => prev.map(p => p.id === id ? createProject(res.data) : p));
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  const deleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      setProjects(prev => prev.filter(p => p.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  return { projects, loading, error, fetchProjects, createProject: createProject_, updateProject, deleteProject };
};