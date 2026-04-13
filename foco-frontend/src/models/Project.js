export const createProject = (data) => ({
  id: data._id,
  name: data.name,
  color: data.color || '#378ADD',
  createdAt: data.createdAt,
});