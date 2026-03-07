import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
});

// Books
export const getBooks    = ()                                    => API.get("/books/");
export const getBook     = (id: number)                          => API.get(`/books/${id}/`);
export const createBook  = (data: Record<string, unknown>)       => API.post("/books/", data);
export const updateBook  = (id: unknown, data: Record<string, unknown>) => API.put(`/books/${id}/`, data);
export const deleteBook  = (id: unknown)                         => API.delete(`/books/${id}/`);

// Authors
export const getAuthors    = ()                                    => API.get("/authors/");
export const createAuthor  = (data: Record<string, unknown>)       => API.post("/authors/", data);
export const updateAuthor  = (id: unknown, data: Record<string, unknown>) => API.put(`/authors/${id}/`, data);
export const deleteAuthor  = (id: unknown)                         => API.delete(`/authors/${id}/`);

// Libraries
export const getLibraries    = ()                                    => API.get("/libraries/");
export const createLibrary   = (data: Record<string, unknown>)       => API.post("/libraries/", data);
export const updateLibrary   = (id: unknown, data: Record<string, unknown>) => API.put(`/libraries/${id}/`, data);
export const deleteLibrary   = (id: unknown)                         => API.delete(`/libraries/${id}/`);

// Members
export const getMembers    = ()                                    => API.get("/members/");
export const createMember  = (data: Record<string, unknown>)       => API.post("/members/", data);
export const updateMember  = (id: unknown, data: Record<string, unknown>) => API.put(`/members/${id}/`, data);
export const deleteMember  = (id: unknown)                         => API.delete(`/members/${id}/`);

// Borrows
export const getBorrows    = ()                                    => API.get("/borrows/");
export const createBorrow  = (data: Record<string, unknown>)       => API.post("/borrows/", data);
export const updateBorrow  = (id: unknown, data: Record<string, unknown>) => API.put(`/borrows/${id}/`, data);
export const deleteBorrow  = (id: unknown)                         => API.delete(`/borrows/${id}/`);