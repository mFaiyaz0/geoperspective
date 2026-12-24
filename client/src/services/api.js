import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      (error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : null) ||
      (error.request ? 'Unable to reach the GeoPerspective API. Is the server running?' : error.message) ||
      'Request failed.';
    return Promise.reject(new Error(message));
  }
);

const api = {
  getEvents: (params) => client.get('/events', { params }),
  getEvent: (id) => client.get(`/events/${id}`),
  getPerspectives: (id) => client.get(`/events/${id}/perspectives`),
  getPartyPositions: (id) => client.get(`/events/${id}/parties`),
  getGraph: (id) => client.get(`/events/${id}/graph`),
  searchGraph: (params) => client.get('/graph/search', { params }),
  getScenarios: (eventId) => client.get(`/scenarios/${eventId}`),
  simulate: (payload) => client.post('/scenarios/simulate', payload),
  ask: (payload) => client.post('/qa', payload),
  getPersonas: () => client.get('/personas'),
  createPersona: (payload) => client.post('/personas', payload),
  updatePersona: (id, payload) => client.put(`/personas/${id}`, payload),
  deletePersona: (id) => client.delete(`/personas/${id}`),
  getGovernance: () => client.get('/governance/sources'),
  getNews: (params) => client.get('/news', { params }),
  getNewsArticle: (url) => client.get('/news/article', { params: { url } }),
};

export default api;
