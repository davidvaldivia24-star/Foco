import { useState, useCallback } from 'react';
import api from '../services/api';
import { createTask } from '../models/Task';

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setTasks(res.data.map(createTask));
    } catch (err) {
      setError('Error al cargar tareas');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTodayTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/tasks/today');
      setTasks(res.data.map(createTask));
    } catch (err) {
      setError('Error al cargar tareas de hoy');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProjectTasks = useCallback(async (projectId) => {
    setLoading(true);
    try {
      const res = await api.get(`/tasks/project/${projectId}`);
      setTasks(res.data.map(createTask));
    } catch (err) {
      setError('Error al cargar tareas del proyecto');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask_ = async (data) => {
    try {
      const res = await api.post('/tasks', data);
      setTasks(prev => [createTask(res.data), ...prev]);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message };
    }
  };

  const updateTask = async (id, data) => {
    try {
      const res = await api.put(`/tasks/${id}`, data);
      setTasks(prev => prev.map(t => t.id === id ? createTask(res.data) : t));
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  const toggleTask = async (id) => {
    try {
      const res = await api.put(`/tasks/${id}/toggle`);
      setTasks(prev => prev.map(t => t.id === id ? createTask(res.data) : t));
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false };
    }
  };

  return { tasks, loading, error, fetchTasks, fetchTodayTasks, fetchProjectTasks, createTask: createTask_, updateTask, toggleTask, deleteTask };
};