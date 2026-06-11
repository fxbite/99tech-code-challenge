import { Request, Response } from 'express';
import { getDb } from '../db/db';
import { Resource, CreateResourceDto, UpdateResourceDto } from '../models/resource';

// Create Resource
export async function createResource(req: Request, res: Response): Promise<void> {
  try {
    const { name, description = '', status = 'active' } = req.body as CreateResourceDto;

    if (!name) {
      res.status(400).json({ error: 'Name is required' });
      return;
    }

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO resources (name, description, status, createdAt, updatedAt) 
       VALUES (?, ?, ?, datetime('now'), datetime('now'))`,
      [name, description, status]
    );

    const newId = result.lastID;
    const newResource = await db.get<Resource>('SELECT * FROM resources WHERE id = ?', [newId]);

    res.status(201).json(newResource);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to create resource' });
  }
}

// Get Resource
export async function getResource(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID format' });
      return;
    }

    const db = await getDb();
    const resource = await db.get<Resource>('SELECT * FROM resources WHERE id = ?', [id]);

    if (!resource) {
      res.status(404).json({ error: 'Resource not found' });
      return;
    }

    res.status(200).json(resource);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch resource' });
  }
}

// List Resources
export async function listResources(req: Request, res: Response): Promise<void> {
  try {
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const db = await getDb();
    let query = 'SELECT * FROM resources';
    const params: any[] = [];
    const conditions: string[] = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('name LIKE ?');
      params.push(`%${search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const resources = await db.all<Resource[]>(query, params);
    res.status(200).json(resources);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to list resources' });
  }
}

// Update Resource
export async function updateResource(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID format' });
      return;
    }

    const { name, description, status } = req.body as UpdateResourceDto;

    const db = await getDb();
    const existing = await db.get<Resource>('SELECT * FROM resources WHERE id = ?', [id]);

    if (!existing) {
      res.status(404).json({ error: 'Resource not found' });
      return;
    }

    const updatedName = name ?? existing.name;
    const updatedDesc = description ?? existing.description;
    const updatedStatus = status ?? existing.status;

    await db.run(
      `UPDATE resources 
       SET name = ?, description = ?, status = ?, updatedAt = datetime('now') 
       WHERE id = ?`,
      [updatedName, updatedDesc, updatedStatus, id]
    );

    const updatedResource = await db.get<Resource>('SELECT * FROM resources WHERE id = ?', [id]);
    res.status(200).json(updatedResource);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update resource' });
  }
}

// Delete Resource
export async function deleteResource(req: Request, res: Response): Promise<void> {
  try {
    const id = parseInt(req.params.id as string);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID format' });
      return;
    }

    const db = await getDb();
    const existing = await db.get<Resource>('SELECT * FROM resources WHERE id = ?', [id]);

    if (!existing) {
      res.status(404).json({ error: 'Resource not found' });
      return;
    }

    await db.run('DELETE FROM resources WHERE id = ?', [id]);
    res.status(200).json({ message: 'Resource deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to delete resource' });
  }
}
