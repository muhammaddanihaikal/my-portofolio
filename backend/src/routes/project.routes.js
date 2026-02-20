import { Router } from 'express';

// Dummy data fallback
const dummyProjects = [
  {
    id: '1',
    title: 'E-Commerce Automation Testing',
    description: 'Automated end-to-end testing framework for large-scale e-commerce platform covering user registration, product search, cart management, checkout process, and payment integration.',
    techStack: ['Selenium', 'Python', 'PyTest', 'Jenkins'],
    githubLink: 'https://github.com/danihaikal/ecommerce-automation',
    testReport: 'https://docs.google.com/document/d/example1',
    category: 'Automation',
    images: [
      { id: '1', url: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=800&q=80', projectId: '1' },
      { id: '2', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80', projectId: '1' },
    ],
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    title: 'Banking API Testing Suite',
    description: 'Comprehensive API testing framework for banking application including authentication, transaction validation, account management, and security testing.',
    techStack: ['Postman', 'Newman', 'JavaScript', 'GitHub Actions'],
    githubLink: 'https://github.com/danihaikal/banking-api-tests',
    testReport: 'https://docs.google.com/document/d/example2',
    category: 'API Testing',
    images: [
      { id: '3', url: 'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80', projectId: '2' },
    ],
    createdAt: new Date('2024-02-20'),
  },
  {
    id: '3',
    title: 'Mobile App Testing Dashboard',
    description: 'Mobile testing automation with real device integration, generating detailed reports and analytics for iOS and Android applications.',
    techStack: ['Appium', 'Java', 'TestNG', 'Allure Report'],
    githubLink: 'https://github.com/danihaikal/mobile-dashboard',
    testReport: 'https://docs.google.com/document/d/example3',
    category: 'Mobile Testing',
    images: [
      { id: '4', url: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80', projectId: '3' },
    ],
    createdAt: new Date('2024-03-10'),
  },
];

const router = Router();

// Get all projects
router.get('/', (req, res) => {
  res.json(dummyProjects);
});

// Get single project by ID
router.get('/:id', (req, res) => {
  const project = dummyProjects.find(p => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  res.json(project);
});

// Create new project (demo mode)
router.post('/', (req, res) => {
  res.status(201).json({ 
    id: String(Date.now()), 
    ...req.body,
    message: 'Project created (demo mode - no database)'
  });
});

// Update project (demo mode)
router.put('/:id', (req, res) => {
  res.json({ 
    id: req.params.id, 
    ...req.body,
    message: 'Project updated (demo mode - no database)'
  });
});

// Delete project (demo mode)
router.delete('/:id', (req, res) => {
  res.status(204).send();
});

export default router;
