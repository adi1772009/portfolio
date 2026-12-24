export interface Project {
  id: string
  name: string
  tagline: string
  description: string
  tags: string[]
  href?: string
  linkLabel?: string
  status: string
}

export interface Skill {
  name: string
  area: string
  note: string
}

export interface LearningEntry {
  number: string
  title: string
  source: string
  description: string
}

export interface SkillCarouselItem {
  title: string
  subtitle: string
  src: string
  alt: string
}

export const profile = {
  name: 'Aditya Lakhani',
  shortGreeting: "Hi, I'm Aditya.",
  headline: 'I build things that teach me.',
  age: 17,
  role: 'Computer Engineering Diploma Student',
  college: 'Government Polytechnic, Jamnagar',
  location: 'Jamnagar, Gujarat, India',
  availability: 'Open to internships and freelance work',
  intro:
    'I am a 17-year-old Computer Engineering student at Government Polytechnic, Jamnagar. I turn curiosity into working software, from a fuel-audit web app to a C IDE that runs on Android.',
  aboutParagraphs: [
    'I am pursuing my Diploma in Computer Engineering at Government Polytechnic, Jamnagar. My main toolkit is C, Python, MySQL, HTML, and CSS, and I use AI tools every day to learn faster and test ideas.',
    'Outside code, I spend time on physics and linear algebra. Every project I have shipped started with a practical question I wanted to solve by building something real.',
  ],
  email: 'alakhani2009@gmail.com',
  phone: '+91 94260 27727',
  phoneHref: 'tel:+919426027727',
  github: 'https://github.com/adi1772009',
  linkedin: 'https://www.linkedin.com/in/aditya-lakhani-055030378',
  footerNote: 'Built in Jamnagar with Three.js, GSAP, and Arc Reactor 3D.',
}

export const skillCarouselItems: SkillCarouselItem[] = [
  {
    title: 'C',
    subtitle: 'Systems & Core Logic',
    src: '/images/skills-3d/skill-c.png',
    alt: 'Sculta 3D titanium C bracket with crimson inner ring and gold bolts',
  },
  {
    title: 'Python',
    subtitle: 'Scripting & Automation',
    src: '/images/skills-3d/skill-python.png',
    alt: 'Sculta 3D interlocking gold and steel dual coils',
  },
  {
    title: 'MySQL',
    subtitle: 'Relational Databases',
    src: '/images/skills-3d/skill-mysql.png',
    alt: 'Sculta 3D stacked obsidian database platters with gold rims',
  },
  {
    title: 'HTML & CSS',
    subtitle: 'Web Interfaces',
    src: '/images/skills-3d/skill-htmlcss.png',
    alt: 'Sculta 3D layered floating UI planes',
  },
  {
    title: 'Figma',
    subtitle: 'Interface Design',
    src: '/images/skills-3d/skill-figma.png',
    alt: 'Sculta 3D interlocking machined Figma emblem blocks',
  },
  {
    title: 'AI Tools & Prompting',
    subtitle: 'Daily Engineering Workflow',
    src: '/images/skills-3d/skill-ai.png',
    alt: 'Sculta 3D faceted crimson neural core with gimbal rings',
  },
]

export const skills: Skill[] = [
  { name: 'C', area: 'Language', note: 'Core systems, logic, and student IDE tooling' },
  { name: 'Python', area: 'Language', note: 'Scripting, automation, and problem solving' },
  { name: 'MySQL', area: 'Database', note: 'Relational schemas and structured queries' },
  { name: 'HTML & CSS', area: 'Web', note: 'Responsive layouts and browser interfaces' },
  { name: 'Figma', area: 'Design', note: 'Wireframes, layout planning, and UI basics' },
  { name: 'AI Tools & Prompting', area: 'Workflow', note: 'Daily learning, debugging, and rapid prototyping' },
]

export const projects: Project[] = [
  {
    id: 'terra-spec',
    name: 'Terra Spec',
    tagline: 'Fuel usage monitoring and data audit',
    description:
      'A web app that tracks fuel usage and turns raw entries into a clear data audit so you can spot patterns and waste. More features are in progress.',
    tags: ['Web App', 'Data', 'Live'],
    href: 'https://terraspec.netlify.app/',
    linkLabel: 'terraspec.netlify.app',
    status: 'Live',
  },
  {
    id: 'c-master-ide',
    name: 'C-master IDE',
    tagline: 'A C language IDE built for students',
    description:
      'An Android C IDE powered by a port of the Tiny C Compiler (TinyCC), built so students can write, compile, and run C programs directly from a phone.',
    tags: ['Android', 'C', 'TinyCC'],
    status: 'Mobile build',
  },
]

export const learning: LearningEntry[] = [
  {
    number: '01',
    title: 'Linear Algebra',
    source: '3Blue1Brown (YouTube)',
    description: 'Visual intuition for vectors, matrices, and linear transformations.',
  },
  {
    number: '02',
    title: 'Python',
    source: 'Code with Harry',
    description: 'Self-taught through the full course with hands-on practice.',
  },
  {
    number: '03',
    title: 'Prompt Engineering',
    source: 'Seminar',
    description: 'Foundations of working clearly and effectively with AI models.',
  },
  {
    number: '04',
    title: 'Figma',
    source: 'freeCodeCamp (YouTube)',
    description: "Interface design basics from Wish's course on YouTube.",
  },
  {
    number: '05',
    title: 'Always Learning',
    source: 'Ongoing',
    description: 'Using AI tools carefully to study faster and build better software.',
  },
]
