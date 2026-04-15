import type { VercelRequest, VercelResponse } from '@vercel/node';

interface User {
  id: string;
  username: string;
  avatar: string;
  isAdmin: boolean;
  createdAt: number;
}

const usersDb = new Map<string, User>();

const ADMIN_USER_ID = '1207076239202975825';

const verifyAuth = (authHeader: string | undefined): { valid: boolean; userId?: string; isAdmin?: boolean } => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }

  const token = authHeader.substring(7);
  
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId, timestamp] = decoded.split(':');
    
    if (!userId || !timestamp) {
      return { valid: false };
    }

    return { 
      valid: true, 
      userId, 
      isAdmin: userId === ADMIN_USER_ID 
    };
  } catch {
    return { valid: false };
  }
};

export const listUsers = async (req: VercelRequest, res: VercelResponse) => {
  const auth = verifyAuth(req.headers.authorization);
  
  if (!auth.valid || !auth.isAdmin) {
    return res.status(403).json({ success: false, error: 'Admin only' });
  }

  return res.status(200).json({
    success: true,
    data: Array.from(usersDb.values())
  });
};

export const getUser = async (req: VercelRequest, res: VercelResponse) => {
  const { id } = req.query;
  
  const auth = verifyAuth(req.headers.authorization);
  if (!auth.valid) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const user = usersDb.get(id as string);
  
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  return res.status(200).json({ success: true, data: user });
};

export const updateUser = async (req: VercelRequest, res: VercelResponse) => {
  const auth = verifyAuth(req.headers.authorization);
  
  if (!auth.valid) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const { id } = req.query;
  const updates = req.body;

  if (id !== auth.userId && !auth.isAdmin) {
    return res.status(403).json({ success: false, error: 'Forbidden' });
  }

  const existing = usersDb.get(id as string);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  const updated = { ...existing, ...updates };
  usersDb.set(id as string, updated);

  return res.status(200).json({ success: true, data: updated });
};

export const deleteUser = async (req: VercelRequest, res: VercelResponse) => {
  const auth = verifyAuth(req.headers.authorization);
  
  if (!auth.valid || !auth.isAdmin) {
    return res.status(403).json({ success: false, error: 'Admin only' });
  }

  const { id } = req.query;
  usersDb.delete(id as string);

  return res.status(200).json({ success: true });
};