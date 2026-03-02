import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
});

// Books
export const getBooks = () => API.get('/books/');
export const getBook = (id) => API.get(`/books/${id}/`);
export const createBook = (data) => API.post('/books/', data);
export const updateBook = (id, data) => API.put(`/books/${id}/`, data);
export const deleteBook = (id) => API.delete(`/books/${id}/`);

// Authors
export const getAuthors = () => API.get('/authors/');
export const createAuthor = (data) => API.post('/authors/', data);
export const updateAuthor = (id, data) => API.put(`/authors/${id}/`, data);
export const deleteAuthor = (id) => API.delete(`/authors/${id}/`);

// Libraries
export const getLibraries = () => API.get('/libraries/');
export const createLibrary = (data) => API.post('/libraries/', data);
export const updateLibrary = (id, data) => API.put(`/libraries/${id}/`, data);
export const deleteLibrary = (id) => API.delete(`/libraries/${id}/`);

// Members
export const getMembers = () => API.get('/members/');
export const createMember = (data) => API.post('/members/', data);
export const updateMember = (id, data) => API.put(`/members/${id}/`, data);
export const deleteMember = (id) => API.delete(`/members/${id}/`);

// Borrows
export const getBorrows = () => API.get('/borrows/');
export const createBorrow = (data) => API.post('/borrows/', data);
export const updateBorrow = (id, data) => API.put(`/borrows/${id}/`, data);
export const deleteBorrow = (id) => API.delete(`/borrows/${id}/`);