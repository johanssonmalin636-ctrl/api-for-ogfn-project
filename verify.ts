import type { VercelRequest, VercelResponse } from '@vercel/node';

const ADMIN_USER_ID = '1207076239202975825';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  const token = authHeader.substring(7);

  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId, timestamp] = decoded.split(':');

    if (!userId || !timestamp) {
      return res.status(401).json({ success: false, error: 'Invalid token format' });
    }

    const userResponse = await fetch(`https://discord.com/api/users/${userId}`, {
      headers: {
        Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      },
    });

    if (!userResponse.ok) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }

    const userData = await userResponse.json();

    return res.status(200).json({
      success: true,
      user: {
        id: userData.id,
        username: userData.username,
        avatar: userData.avatar,
        isAdmin: userData.id === ADMIN_USER_ID,
      },
    });
  } catch (error) {
    console.error('Verify error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}