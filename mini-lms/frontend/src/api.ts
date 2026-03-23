import axios from 'axios';

const api = axios.create({
    baseURL: '/api'
});

export const getParents = async () => (await api.get('/parents')).data;
export const createParent = async (data: any) => (await api.post('/parents', data)).data;

export const getStudents = async () => (await api.get('/students')).data;
export const createStudent = async (data: any) => (await api.post('/students', data)).data;

export const getClasses = async (day?: string) => (await api.get('/classes', { params: { day } })).data;
export const createClass = async (data: any) => (await api.post('/classes', data)).data;

export const registerForClass = async (classId: string, studentId: string) => 
    (await api.post(`/classes/${classId}/register`, { student_id: studentId })).data;

export const cancelRegistration = async (registrationId: string) => 
    (await api.delete(`/registrations/${registrationId}`)).data;

export const createSubscription = async (data: any) => (await api.post('/subscriptions', data)).data;
export const getSubscription = async (id: string) => (await api.get(`/subscriptions/${id}`)).data;

export default api;
