import { Router, Request, Response } from 'express';
import { DocumentModel } from '../models/document.model';
import { createDocumentSchema, updateDocumentSchema } from 'shared';

const router = Router();

// GET /api/documents - List all documents (optionally filter by folder)
router.get('/', async (req: Request, res: Response) => {
  try {
    const folderId = req.query.folderId ? parseInt(req.query.folderId as string) : undefined;
    const documents = await DocumentModel.findAll(folderId);
    res.json(documents);
  } catch (error) {
    throw error;
  }
});

// GET /api/documents/:id - Get document by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const document = await DocumentModel.findById(id);
    
    if (!document) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    res.json(document);
  } catch (error) {
    throw error;
  }
});

// POST /api/documents - Create a new document
router.post('/', async (req: Request, res: Response) => {
  try {
    const validData = createDocumentSchema.parse(req.body);
    const document = await DocumentModel.create(validData);
    res.status(201).json(document);
  } catch (error) {
    throw error;
  }
});

// PUT /api/documents/:id - Update a document
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const validData = updateDocumentSchema.parse(req.body);
    
    const document = await DocumentModel.update(id, validData);
    
    if (!document) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    res.json(document);
  } catch (error) {
    throw error;
  }
});

// DELETE /api/documents/:id - Delete a document
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await DocumentModel.delete(id);
    
    if (!deleted) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    throw error;
  }
});

export default router;
