import { Router, Request, Response } from 'express';
import { FolderModel } from '../models/folder.model';
import { DocumentModel } from '../models/document.model';

const router = Router();

// GET /api/search?q=query - Search across documents and folders
router.get('/', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query || query.trim().length === 0) {
      res.json({ folders: [], documents: [] });
      return;
    }

    // Search documents
    const documents = await DocumentModel.search(query);

    // Search folders (simple name matching)
    const allFolders = await FolderModel.findAll();
    const folders = allFolders.filter(f =>
      f.name.toLowerCase().includes(query.toLowerCase())
    );

    res.json({ folders, documents });
  } catch (error) {
    throw error;
  }
});

export default router;
