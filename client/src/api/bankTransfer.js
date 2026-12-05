import apiClient from './apiClient';

const bankTransferService = {
  submit: (formData) =>
    apiClient.post('/payment/bank-transfer', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getMyTransfers: (paymentType) =>
    apiClient.get('/payment/bank-transfer/my', {
      params: paymentType ? { paymentType } : {},
    }),

  listAll: (params = {}) =>
    apiClient.get('/payment/bank-transfer/all', { params }),

  verify: (id, data) =>
    apiClient.patch(`/payment/bank-transfer/${id}/verify`, data),
};

export default bankTransferService;
