import pool from '../db/connection';
import { Document } from 'shared';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class DocumentModel {
  /**
   * Get all documents, optionally filtered by folder
   */
  static async findAll(folderId?: number): Promise<Document[]> {
    const query = folderId
      ? 'SELECT * FROM documents WHERE folder_id = ? ORDER BY name'
      : 'SELECT * FROM documents ORDER BY created_at DESC';
    
    const params = folderId ? [folderId] : [];
    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    return rows as Document[];
  }

  /**
   * Get document by ID
   */
  static async findById(id: number): Promise<Document | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM documents WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) return null;
    return rows[0] as Document;
  }

  /**
   * Create a new document
   */
  static async create(data: {
    name: string;
    type: string;
    size?: number;
    folder_id?: number;
    description?: string;
  }): Promise<Document> {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO documents (name, type, size, folder_id, description) VALUES (?, ?, ?, ?, ?)',
      [data.name, data.type, data.size || null, data.folder_id || null, data.description || null]
    );
    
    const document = await this.findById(result.insertId);
    if (!document) throw new Error('Failed to create document');
    return document;
  }

  /**
   * Update a document
   */
  static async update(
    id: number,
    data: {
      name?: string;
      type?: string;
      size?: number;
      folder_id?: number | null;
      description?: string;
    }
  ): Promise<Document | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.type !== undefined) {
      updates.push('type = ?');
      values.push(data.type);
    }
    if (data.size !== undefined) {
      updates.push('size = ?');
      values.push(data.size);
    }
    if (data.folder_id !== undefined) {
      updates.push('folder_id = ?');
      values.push(data.folder_id);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description);
    }

    if (updates.length === 0) return this.findById(id);

    values.push(id);
    await pool.query(
      `UPDATE documents SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  /**
   * Delete a document
   */
  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM documents WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Search documents by name
   */
  static async search(query: string): Promise<Document[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM documents WHERE name LIKE ? ORDER BY name LIMIT 50',
      [`%${query}%`]
    );
    return rows as Document[];
  }
}
