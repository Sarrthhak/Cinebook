import axiosInstance from './axiosInstance';

export const bookingService = {
  createBooking: (data: any) => axiosInstance.post('/cinebook/bookings/createBooking', data),
  getBookingById: (id: number) => axiosInstance.get(`/cinebook/bookings/getBookingById/${id}`),
  getBookingsByUser: (userId: number) => axiosInstance.get(`/cinebook/bookings/user/${userId}`),
  getBookingsByShow: (showId: number) => axiosInstance.get(`/cinebook/bookings/show/${showId}`),
  getAllBookings: () => axiosInstance.get('/cinebook/bookings/getAllBookings'),
  cancelBooking: (id: number) => axiosInstance.put(`/cinebook/bookings/cancel/${id}`),
};
