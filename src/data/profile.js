// Personal profile information for the résumé page

export const profile = {
  name: 'Zaki Amin Ahmad',
  role: 'Full-Stack Developer & Data Analyst',
  location: 'Toronto, Canada',
  seeking: 'Summer 2027 co\u2011op',
  email: 'zakiiaminn@gmail.com',
  github: 'https://github.com/zakiaminn',
  linkedin: 'https://www.linkedin.com/in/zakiamin/',
  // The co-op résumé, without the phone number: this file is public.
  resumePdf: '/ZakiAminAhmadResume.pdf',
};

export const skillGroups = [
  {
    label: 'Languages',
    items: ['JavaScript', 'TypeScript', 'Python', 'SQL', 'Java', 'Swift', 'C', 'C++', 'C#', 'HTML / CSS', 'Bash', 'Assembly (MIPS, x86)'],
  },
  {
    label: 'Frameworks',
    items: ['React', 'Next.js', 'Node / Express', 'FastAPI', 'Spring Boot', 'ASP.NET Core', '.NET MAUI', 'Blazor', 'SwiftUI', 'Tailwind CSS', 'Vite', 'Framer Motion', 'three.js', 'Streamlit'],
  },
  {
    label: 'Data',
    items: ['PostgreSQL', 'PostGIS', 'TimescaleDB', 'SQL Server', 'SQLite', 'Redis', 'Supabase', 'Firebase', 'SQLAlchemy', 'Entity Framework Core', 'pandas / NumPy / SciPy', 'Jupyter', 'Excel', 'SSIS', 'BeautifulSoup', 'Hadoop / HDFS'],
  },
  {
    label: 'Practices',
    items: ['ETL pipelines', 'Data warehousing (star schema, OLAP)', 'REST APIs', 'OAuth 2.0 / JWT', 'Statistical testing', 'UML & design patterns', 'TCP/IP & sockets', 'LLM integration'],
  },
  {
    label: 'Testing',
    items: ['pytest', 'JUnit', 'Vitest', 'Playwright'],
  },
  {
    label: 'DevOps & cloud',
    items: ['Git', 'GitHub Actions', 'Docker', 'Linux', 'Cloudflare', 'Oracle Cloud', 'Gradle', 'CMake', 'npm'],
  },
  {
    label: 'Tools',
    items: ['Wireshark', 'SAP ERP', 'Xcode', 'Android Studio'],
  },
  {
    label: 'Hardware',
    items: ['ESP32', 'Arduino / PlatformIO', 'VHDL / Quartus', '3D CAD (build123d)'],
  },
];

export const timeline = [
  {
    id: 'sheridan',
    kind: 'education',
    start: '2024',
    end: '2028',
    role: 'Computer Science, Sheridan College',
    detail:
      'An Honours Bachelor’s degree specializing in data analytics: data pipelines, database management, and software architecture. Graduating in April 2028. The trading and analytics systems on this page were built outside of coursework.',
  },
  {
    id: 'ms-properties',
    kind: 'experience',
    start: '2026',
    end: '2026',
    role: 'Freelance Web Developer, MS\u00a0Properties',
    detail:
      'Designed and built the website for a Calgary company that rents out its own homes. Each home has its own page and photo gallery, and the sitemap and share images are generated from the same listing data. Built with Next.js and hosted on Cloudflare.',
    link: { label: 'msproperties.ca', href: 'https://msproperties.ca' },
  },
  {
    id: 'freelance',
    kind: 'experience',
    start: '2022',
    end: '2024',
    role: 'Freelance Web Developer',
    detail:
      'Designed and shipped custom web applications for clients, including a real estate platform with dynamic listing logic and bespoke React components.',
  },
];
