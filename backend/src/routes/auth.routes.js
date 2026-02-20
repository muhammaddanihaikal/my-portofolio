import { Router } from 'express';

const router = Router();

// Demo mode - mock auth endpoints
// Sign up (demo)
router.post('/signup', async (req, res) => {
  try {
    const { email, name } = req.body;
    res.json({ 
      user: { id: 'demo-user', email, name }, 
      message: 'Account created (demo mode)' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sign in (demo)
router.post('/signin', async (req, res) => {
  try {
    const { email } = req.body;
    res.json({ 
      user: { id: 'demo-user', email }, 
      message: 'Signed in (demo mode)' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sign out (demo)
router.post('/signout', async (req, res) => {
  res.json({ message: 'Signed out (demo mode)' });
});

// Get session (demo)
router.get('/session', async (req, res) => {
  res.json({ 
    session: null, 
    message: 'Auth not configured (demo mode)' 
  });
});

export default router;
