import axiosInstance from './axiosInstance';

export const userService = {
  register: (data: any) => axiosInstance.post('/cinebook/auth/register', data),
  login: (data: any) => axiosInstance.post('/cinebook/auth/login', data),
  getAllUsers: () => axiosInstance.get('/cinebook/auth/all'),
  getUserById: (id: number) => axiosInstance.get(`/cinebook/auth/get/${id}`),
  updateUser: (id: number, data: any) => axiosInstance.put(`/cinebook/auth/update/${id}`, data),
  deleteUser: (id: number) => axiosInstance.delete(`/cinebook/auth/delete/${id}`),
};
