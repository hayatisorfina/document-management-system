import { z } from 'zod';

// ============= Folder Schemas =============

export const createFolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(255, 'Folder name too long'),
  parent_id: z.number().positive().optional(),
  description: z.string().max(255, 'Description too long').optional(),
});

export const updateFolderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(255, 'Folder name too long').optional(),
  parent_id: z.number().positive().nullable().optional(),
  description: z.string().max(255, 'Description too long').optional(),
});

// ============= Document Schemas =============

export const documentTypeEnum = z.enum(['pdf', 'docx', 'txt', 'link', 'xlsx', 'pptx']);

export const createDocumentSchema = z.object({
  name: z.string().min(1, 'Document name is required').max(255, 'Document name too long'),
  type: documentTypeEnum,
  size: z.number().positive('Size must be positive').optional(),
  folder_id: z.number().positive().optional(),
  description: z.string().max(255, 'Description too long').optional(),
});

export const updateDocumentSchema = z.object({
  name: z.string().min(1, 'Document name is required').max(255, 'Document name too long').optional(),
  type: documentTypeEnum.optional(),
  size: z.number().positive('Size must be positive').optional(),
  folder_id: z.number().positive().nullable().optional(),
  description: z.string().max(255, 'Description too long').optional(),
});

// ============= Type Inference =============

export type CreateFolderDto = z.infer<typeof createFolderSchema>;
export type UpdateFolderDto = z.infer<typeof updateFolderSchema>;
export type CreateDocumentDto = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentDto = z.infer<typeof updateDocumentSchema>;
export type DocumentType = z.infer<typeof documentTypeEnum>;
