export const createTask = (data) => ({
  id: data._id,
  title: data.title,
  description: data.description || '',
  priority: data.priority || 'media',
  completed: data.completed || false,
  dueDate: data.dueDate || null,
  project: data.project ? {
    id: data.project._id,
    name: data.project.name,
    color: data.project.color,
  } : null,
});