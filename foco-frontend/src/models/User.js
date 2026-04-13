export const createUser = (data) => ({
  id: data._id,
  name: data.name,
  email: data.email,
});