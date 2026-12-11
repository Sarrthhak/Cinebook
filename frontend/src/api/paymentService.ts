import axiosInstance from './axiosInstance';

export const paymentService = {
  processPayment: (data: any) => axiosInstance.post('/cinebook/payments/process', data),
  getPaymentById: (id: string) => axiosInstance.get(`/cinebook/payments/${id}`),
  getPaymentsByBooking: (bookingId: number) => axiosInstance.get(`/cinebook/payments/booking/${bookingId}`),
  getAllPayments: () => axiosInstance.get('/cinebook/payments/all'),
  refundPayment: (id: string) => axiosInstance.put(`/cinebook/payments/refund/${id}`),
  markSuccess: (id: string) => axiosInstance.put(`/cinebook/payments/success/${id}`),
  markFailed: (id: string) => axiosInstance.put(`/cinebook/payments/failed/${id}`),
};
