import type { VercelRequest, VercelResponse } from '@vercel/node';

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID!;
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET!;
const DISCORD_REDIRECT_URI = 'https://inventaservices.xyz/api/auth/callback';

const ADMIN_USER_ID = '1207076239202975825';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { accessToken } = req.body;

  if (!accessToken) {
    return res.status(400).json({ success: false, error: 'No access token provided' });
  }

  try {
    const discordResponse = await fetch('https://discord.com/api/users/@me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!discordResponse.ok) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    const userData = await discordResponse.json();

    const isAdmin = userData.id === ADMIN_USER_ID;

    const sessionToken = Buffer.from(`${userData.id}:${Date.now()}`).toString('base64');

    return res.status(200).json({
      success: true,
      user: {
        id: userData.id,
        username: userData.username,
        avatar: userData.avatar,
        isAdmin,
      },
      token: sessionToken,
    });
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}