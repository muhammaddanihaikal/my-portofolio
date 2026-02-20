export const skills = [
  { id: 1, name: 'Python', icon: '🐍' },
  { id: 2, name: 'Selenium', icon: '🔍' },
  { id: 3, name: 'Cypress', icon: '🌿' },
  { id: 4, name: 'Playwright', icon: '🎭' },
  { id: 5, name: 'Postman', icon: '📮' },
  { id: 6, name: 'Jira', icon: '📋' },
  { id: 7, name: 'Git', icon: '🦊' },
  { id: 8, name: 'SQL', icon: '🗄️' },
]

export const experience = [
  {
    id: 1,
    company: 'PT. Zegen Solusi Mandiri',
    role: 'Quality Assurance',
    period: '2025 - Present',
    description: 'Responsible for end-to-end testing automation, API testing, and ensuring product quality across multiple projects.',
  },
  {
    id: 2,
    company: 'PT. Zegen Solusi Mandiri',
    role: 'Quality Assurance Intern',
    period: 'Dec 2024 - Jul 2025',
    location: 'Tangerang',
    description: 'Internship focused on learning automation testing fundamentals, API testing, and quality assurance processes.',
  },
  {
    id: 3,
    company: 'PT. GIT Solution',
    role: 'Web Developer Intern',
    period: 'Aug 2023 - Dec 2023',
    location: 'Yogyakarta',
    description: 'Internship experience in web development, building responsive websites and learning modern frontend technologies.',
  },
]

export const projects = [
  {
    id: '1',
    title: 'E-Commerce Automation Testing',
    description: 'Automated end-to-end testing framework for large-scale e-commerce platform covering user registration, product search, cart management, checkout process, and payment integration.',
    techStack: ['Selenium', 'Python', 'PyTest', 'Jenkins'],
    githubLink: 'https://github.com/danihaikal/ecommerce-automation',
    testReport: 'https://docs.google.com/document/d/example1',
    images: [
      'https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=800&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
    ],
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    title: 'Banking API Testing Suite',
    description: 'Comprehensive API testing framework for banking application including authentication, transaction validation, account management, and security testing.',
    techStack: ['Postman', 'Newman', 'JavaScript', 'GitHub Actions'],
    githubLink: 'https://github.com/danihaikal/banking-api-tests',
    testReport: 'https://docs.google.com/document/d/example2',
    images: [
      'https://images.unsplash.com/photo-1559526324-593bc073d938?w=800&q=80',
      'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80',
    ],
    createdAt: '2024-02-20',
  },
  {
    id: '3',
    title: 'Mobile App Testing Dashboard',
    description: 'Mobile testing automation with real device integration, generating detailed reports and analytics for iOS and Android applications.',
    techStack: ['Appium', 'Java', 'TestNG', 'Allure Report'],
    githubLink: 'https://github.com/danihaikal/mobile-dashboard',
    testReport: 'https://docs.google.com/document/d/example3',
    images: [
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80',
      'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800&q=80',
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80',
    ],
    createdAt: '2024-03-10',
  },
  {
    id: '4',
    title: 'Healthcare Portal Performance Testing',
    description: 'Load and stress testing for healthcare patient portal using JMeter, simulating thousands of concurrent users to ensure system stability.',
    techStack: ['JMeter', 'Grafana', 'Docker', 'Python'],
    githubLink: 'https://github.com/danihaikal/healthcare-perf',
    testReport: 'https://docs.google.com/document/d/example4',
    images: [
      'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80',
      'https://images.unsplash.com/photo-1576091160550-217289439584?w=800&q=80',
    ],
    createdAt: '2024-04-05',
  },
  {
    id: '5',
    title: 'CI/CD Pipeline for QA',
    description: 'Automated continuous integration pipeline for running automated tests on every commit with real-time reporting and bug tracking integration.',
    techStack: ['GitHub Actions', 'Docker', 'Slack', 'Selenium'],
    githubLink: 'https://github.com/danihaikal/cicd-pipeline',
    testReport: 'https://docs.google.com/document/d/example5',
    images: [
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800&q=80',
    ],
    createdAt: '2024-05-12',
  },
]
