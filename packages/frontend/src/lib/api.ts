import axios from 'axios';
import {
  Folder,
  Document,
  CreateFolderDto,
  UpdateFolderDto,
  CreateDocumentDto,
  UpdateDocumentDto,
  SearchResult,
} from 'shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============= Folder API =============

export const folderApi = {
  getAll: () => api.get<Folder[]>('/folders').then(res => res.data),
  
  getById: (id: number) => api.get<Folder & { children: Folder[]; documents: Document[] }>(`/folders/${id}`).then(res => res.data),
  
  create: (data: CreateFolderDto) => api.post<Folder>('/folders', data).then(res => res.data),
  
  update: (id: number, data: UpdateFolderDto) => api.put<Folder>(`/folders/${id}`, data).then(res => res.data),
  
  delete: (id: number) => api.delete(`/folders/${id}`).then(res => res.data),
};

// ============= Document API =============

export const documentApi = {
  getAll: (folderId?: number) => {
    const params = folderId ? { folderId } : {};
    return api.get<Document[]>('/documents', { params }).then(res => res.data);
  },
  
  getById: (id: number) => api.get<Document>(`/documents/${id}`).then(res => res.data),
  
  create: (data: CreateDocumentDto) => api.post<Document>('/documents', data).then(res => res.data),
  
  update: (id: number, data: UpdateDocumentDto) => api.put<Document>(`/documents/${id}`, data).then(res => res.data),
  
  delete: (id: number) => api.delete(`/documents/${id}`).then(res => res.data),
};

// ============= Search API =============

export const searchApi = {
  search: (query: string) => api.get<SearchResult>('/search', { params: { q: query } }).then(res => res.data),
};

export default api;
