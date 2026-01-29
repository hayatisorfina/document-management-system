import pool from '../db/connection';
import { Folder } from 'shared';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export class FolderModel {
  /**
   * Get all folders with hierarchical structure
   */
  static async findAll(): Promise<Folder[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM folders ORDER BY parent_id, name'
    );
    return rows as Folder[];
  }

  /**
   * Get folder by ID with its documents and subfolders
   */
  static async findById(id: number): Promise<Folder | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM folders WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) return null;
    return rows[0] as Folder;
  }

  /**
   * Get child folders of a parent
   */
  static async getChildren(parentId: number | null): Promise<Folder[]> {
    const query = parentId === null
      ? 'SELECT * FROM folders WHERE parent_id IS NULL ORDER BY name'
      : 'SELECT * FROM folders WHERE parent_id = ? ORDER BY name';
    
    const params = parentId === null ? [] : [parentId];
    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    return rows as Folder[];
  }

  /**
   * Create a new folder
   */
  static async create(data: { name: string; parent_id?: number; description?: string }): Promise<Folder> {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO folders (name, parent_id, description) VALUES (?, ?, ?)',
      [data.name, data.parent_id || null, data.description || null]
    );
    
    const folder = await this.findById(result.insertId);
    if (!folder) throw new Error('Failed to create folder');
    return folder;
  }

  /**
   * Update a folder
   */
  static async update(
    id: number,
    data: { name?: string; parent_id?: number | null; description?: string }
  ): Promise<Folder | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.parent_id !== undefined) {
      updates.push('parent_id = ?');
      values.push(data.parent_id);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description);
    }

    if (updates.length === 0) return this.findById(id);

    values.push(id);
    await pool.query(
      `UPDATE folders SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return this.findById(id);
  }

  /**
   * Delete a folder (cascade handled by database)
   */
  static async delete(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM folders WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}
