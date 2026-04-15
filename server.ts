import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

app.post('/api/auth/callback', async (req, res) => {
  const { accessToken } = req.body;
  
  if (!accessToken) {
    return res.status(400).json({ success: false, error: 'No access token' });
  }

  try {
    const discordRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    
    if (!discordRes.ok) {
      return res.status(401).json({ success: false, error: 'Invalid token' });
    }

    const userData = await discordRes.json();
    const isAdmin = userData.id === '1207076239202975825';
    const sessionToken = Buffer.from(`${userData.id}:${Date.now()}`).toString('base64');

    res.json({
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
    console.error(error);
    res.status(500).json({ success: false, error: 'Internal error' });
  }
});

app.get('/api/auth/verify', async (req, res) => {
  const auth = req.headers.authorization;
  
  if (!auth) {
    return res.status(401).json({ success: false, error: 'No token' });
  }

  const token = auth.replace('Bearer ', '');
  
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [userId] = decoded.split(':');
    
    res.json({
      success: true,
      user: { id: userId, isAdmin: userId === '1207076239202975825' }
    });
  } catch {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});