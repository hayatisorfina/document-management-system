import { Router, Request, Response } from 'express';
import { FolderModel } from '../models/folder.model';
import { DocumentModel } from '../models/document.model';
import { createFolderSchema, updateFolderSchema } from 'shared';

const router = Router();

// GET /api/folders - List all folders
router.get('/', async (req: Request, res: Response) => {
  try {
    const folders = await FolderModel.findAll();
    res.json(folders);
  } catch (error) {
    throw error;
  }
});

// GET /api/folders/:id - Get folder by ID with its contents
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const folder = await FolderModel.findById(id);
    
    if (!folder) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    // Get child folders
    const children = await FolderModel.getChildren(id);
    
    // Get documents in this folder
    const documents = await DocumentModel.findAll(id);

    res.json({ ...folder, children, documents });
  } catch (error) {
    throw error;
  }
});

// POST /api/folders - Create a new folder
router.post('/', async (req: Request, res: Response) => {
  try {
    const validData = createFolderSchema.parse(req.body);
    const folder = await FolderModel.create(validData);
    res.status(201).json(folder);
  } catch (error) {
    throw error;
  }
});

// PUT /api/folders/:id - Update a folder
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const validData = updateFolderSchema.parse(req.body);
    
    const folder = await FolderModel.update(id, validData);
    
    if (!folder) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    res.json(folder);
  } catch (error) {
    throw error;
  }
});

// DELETE /api/folders/:id - Delete a folder
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const deleted = await FolderModel.delete(id);
    
    if (!deleted) {
      res.status(404).json({ error: 'Folder not found' });
      return;
    }

    res.json({ message: 'Folder deleted successfully' });
  } catch (error) {
    throw error;
  }
});

export default router;
