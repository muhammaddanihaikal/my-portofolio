import { Router } from 'express';

// Dummy skills fallback
const dummySkills = [
  { id: '1', name: 'Python', icon: '🐍', category: 'Programming' },
  { id: '2', name: 'Selenium', icon: '🔍', category: 'Automation' },
  { id: '3', name: 'Cypress', icon: '🌿', category: 'Automation' },
  { id: '4', name: 'Playwright', icon: '🎭', category: 'Automation' },
  { id: '5', name: 'Postman', icon: '📮', category: 'API Testing' },
  { id: '6', name: 'Jira', icon: '📋', category: 'Project Management' },
  { id: '7', name: 'Git', icon: '🦊', category: 'Version Control' },
  { id: '8', name: 'SQL', icon: '🗄️', category: 'Database' },
];

const router = Router();

// Get all skills
router.get('/', (req, res) => {
  res.json(dummySkills);
});

// Get single skill by ID
router.get('/:id', (req, res) => {
  const skill = dummySkills.find(s => s.id === req.params.id);
  if (!skill) {
    return res.status(404).json({ error: 'Skill not found' });
  }
  res.json(skill);
});

// Create new skill (demo mode)
router.post('/', (req, res) => {
  res.status(201).json({ 
    id: String(Date.now()), 
    ...req.body,
    message: 'Skill created (demo mode - no database)'
  });
});

// Update skill (demo mode)
router.put('/:id', (req, res) => {
  res.json({ 
    id: req.params.id, 
    ...req.body,
    message: 'Skill updated (demo mode - no database)'
  });
});

// Delete skill (demo mode)
router.delete('/:id', (req, res) => {
  res.status(204).send();
});

export default router;
