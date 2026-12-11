// =====================================================================
//  PORTFOLIO CONTENT — edit this file to change anything you read on
//  the site: your name, links, the five stars, their text and images.
//
//  Anything marked  PLACEHOLDER  is a stand-in you should replace.
//  Search this file for "PLACEHOLDER" to find them all.
// =====================================================================

// ---------- Types (the "shape" each piece of content must follow) ----------

/** Names of the small icons that can appear inside a skill pill. */
export type IconName =
  | 'next'
  | 'database'
  | 'code'
  | 'brain'
  | 'puzzle'
  | 'pen'
  | 'layout'
  | 'film'
  | 'cap'
  | 'spark'
  | 'compass'
  | 'layers'
  | 'plug'
  | 'webhook'
  | 'python'
  | 'bot'
  | 'mail'
  | 'devices'
  | 'megaphone'
  | 'store'
  | 'shield'
  | 'pulse'
  | 'phone'
  | 'terminal'

export type Skill = { label: string; icon: IconName }

/**
 * One picture in an entry's carousel.
 * - src: file path inside the /public folder (no leading slash),
 *        e.g. "images/lpt/my-screenshot.png"
 * - alt: describes the image for screen readers (what's in it)
 * - caption: the short line shown under the image
 */
export type EntryImage = {
  src: string
  alt: string
  caption: string
  /** Optional: a short bold title shown above the caption. */
  title?: string
  /** Optional: clicking the image opens this web page in a new tab. */
  href?: string
  /**
   * Optional: a video file (inside /public) to play in this slide.
   * When set, src is the still picture shown before it plays.
   */
  video?: string
}

/**
 * An embedded post (e.g. from LinkedIn), shown under the images.
 * - src: the "src" from the embed code the site gives you
 * - height: the height from that embed code, in pixels
 */
/** heading: optional bold line shown above the caption, like the image titles. */
export type EntryEmbed = { src: string; title: string; caption: string; height: number; heading?: string }

/** A point on the constellation, in percent of the drawing area (0–100). */
type Point = { x: number; y: number }

export type Entry = {
  /** Short unique id, used internally. Lowercase, no spaces. */
  id: string
  /** Text next to the star. Use an array to break it onto two lines. */
  starLabel: string[]
  /** Where the star sits on desktop and on mobile (percent of the area). */
  position: { desktop: Point; mobile: Point }
  /** Big title at the top of the panel. */
  title: string
  /** Optional: a shorter name for the small phone card (e.g. "Georgia Tech"). */
  shortTitle?: string
  /** Small spaced-out line under the title. */
  role: string
  /** Optional extra line under the role (e.g. a specialization). */
  detail?: string
  /** true shows a "Current" badge. */
  current?: boolean
  /** Bold one-liner. */
  headline: string
  /** One or two sentences shown on the card. */
  summary: string
  /** Pills under the summary. Up to about five. */
  skills: Skill[]
  /** Longer paragraphs shown in the full (expanded) entry. */
  body: string[]
  /** Optional bullet list shown in the full entry. Leave [] to hide it. */
  highlights: string[]
  /** Optional carousel images. Leave [] to hide the image area. */
  images: EntryImage[]
  /** Optional embedded post shown under the images. */
  embed?: EntryEmbed
  /** Optional: shows Email / LinkedIn buttons inside this entry. */
  showContactLinks?: boolean
}

// ---------- You ----------

export const profile = {
  name: 'Juan Fernandez',
  title: 'Full-Stack Developer',
  // Used for the browser tab and search-engine description.
  description:
    'Juan Fernandez is a full-stack developer at LPT Realty and an M.S. in Computer Science (AI) student at Georgia Tech.',
}

// ---------- Header links ----------
// Set `placeholder: false` once you've put in the real value.
// While a link is still a placeholder, the local dev server shows a small
// "placeholder" tag next to it so you don't forget (the tag never ships).

export const links = {
  email: {
    label: 'Email',
    // Shown under your title in the header (keep the "mailto:" part).
    href: 'mailto:juancy2002@gmail.com',
    placeholder: false,
  },
  linkedin: {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/juan-fernandez-b76365115/',
    placeholder: false,
  },
  resume: {
    label: 'Résumé',
    // Empty for now, so the Résumé button is hidden everywhere.
    // When it's ready, paste the Google Drive share link here, e.g.
    // href: 'https://drive.google.com/file/d/.../view',
    href: '',
    placeholder: false,
  },
  // GitHub is intentionally NOT shown in the public header.
}

// ---------- The five stars ----------
// The order here is the order of the constellation line:
// LPT → Georgia Tech → Ripley's → UCF → Early Work.
// The first entry is the one selected when the page opens.

export const entries: Entry[] = [
  {
    id: 'lpt',
    starLabel: ['LPT'],
    position: { desktop: { x: 14, y: 8 }, mobile: { x: 14, y: 8 } },
    title: 'LPT Realty',
    role: 'Junior Full Stack Developer',
    current: true,
    headline: 'Building software end to end',
    summary:
      'I build, test, deploy, and maintain software across the organization, ranging from marketing websites and internal dashboards to enterprise applications.',
    skills: [
      // Order matters: on a phone only the first one or two fit before you
      // have to swipe, so the strongest tags go first.
      { label: 'Agentic AI', icon: 'bot' },
      { label: 'Full-Stack Development', icon: 'layers' },
      { label: 'Next.js / React', icon: 'next' },
      { label: 'Python', icon: 'python' },
      { label: 'API Integrations', icon: 'plug' },
      { label: 'Webhooks', icon: 'webhook' },
      { label: 'Claude Code & Codex', icon: 'terminal' },
    ],
    // Juan's own copy (12-10). He chose what to share here.
    body: [
      'My work at LPT Realty ranges from building marketing websites and internal dashboards to contributing to enterprise software for Speculo, an AI company acquired by LPT Aperture Holdings.',
      'For Speculo, I’ve worked on projects such as building and releasing features that enrich lead data through third-party APIs and developing and testing CRM integrations with platforms like Follow Up Boss. I also help maintain AI voice agents used for lead outreach and assist in releasing new versions to clients. I’ve also contributed to backend architecture decisions involving data storage and query performance.',
      'For FallCon 2026, an event LPT hosts for real estate agents across the company, I helped build a dashboard where staff could check the live schedule, find key event information, and see where help was needed. Vendors could scan attendee badges, and the system automatically emailed each vendor their collected leads at the end of each event day. I also helped build one of the event’s marketing websites to support ticket sales and sponsorships.',
    ],
    highlights: [
      'Plan software architecture and design databases.',
      'Build features across the full stack using technologies such as TypeScript, Next.js, React, Vue.js, and Python, while integrating services through APIs and webhooks.',
      'Develop agentic AI features across voice calls, text messages and email follow-ups, improving the prompts and tools the agents use with leads.',
      'Run functional and regression tests, validate API responses, and verify fixes before release.',
      'Help maintain live production apps and work with customer support to fix bugs users report.',
      // From his résumé: how he works on a team, and with AI coding tools.
      'Work in a Git-based team workflow with pull requests and code reviews, using Claude Code and OpenAI Codex to plan, build and debug.',
    ],
    images: [
      {
        src: 'videos/voice-agent-demo-poster.webp',
        video: 'videos/voice-agent-demo.mp4',
        alt: 'Video of a simulated call: an AI voice agent talks with me, acting as a prospective real estate client, with the live transcript shown on screen.',
        title: 'AI Voice Agent Demo',
        caption: 'A demonstration of one of Speculo’s AI voice agents that I’ve helped maintain, test, and improve, with me acting as a prospective real estate client during a simulated call.',
      },
      {
        src: 'images/lpt/fallcon-website.webp',
        alt: 'FallCon Legacy promotional website by LPT Realty, with the headline "Your definition of success gets written here," a Purchase Tickets button and the event dates in Lakeland, Florida.',
        title: 'FallCon Promotional Website',
        caption: 'A FallCon promotional website I helped build to support ticket sales and attract sponsors, working on both its frontend and backend components.',
      },
      {
        src: 'images/lpt/fallcon-event.webp',
        alt: 'Juan wearing a staff badge, standing next to a large lit-up "lpt realty — Brokerage for Life" sign at the FallCon Legacy conference.',
        title: 'On Site at FallCon 2026',
        caption: 'At FallCon in Lakeland, Florida, supporting the internal FallCon dashboard our team developed to help run operations at the event.',
      },
    ],
  },
  {
    id: 'georgia-tech',
    starLabel: ['Georgia', 'Tech (M.S.)'],
    position: { desktop: { x: 44, y: 29 }, mobile: { x: 44, y: 28 } },
    title: 'Georgia Institute of Technology',
    shortTitle: 'Georgia Tech',
    role: 'Master of Science in Computer Science',
    detail: 'Artificial Intelligence Specialization',
    current: true,
    headline: 'Expanding my knowledge of computer science',
    summary:
      'My graduate studies at Georgia Tech have allowed me to explore different areas of computer science beyond my day-to-day professional experience.',
    skills: [
      { label: 'Artificial Intelligence', icon: 'brain' },
      { label: 'Software Engineering & Architecture', icon: 'layers' },
      { label: 'Computational Reasoning', icon: 'puzzle' },
      { label: 'Cybersecurity', icon: 'shield' },
      { label: 'Cognitive Science & Theory', icon: 'spark' },
    ],
    body: [
      'Throughout my master’s program, I have worked on projects ranging from the architecture and development of full-stack software systems to the creation of an intelligent agent capable of solving complex visual reasoning puzzles.',
      'My coursework has also introduced me to software applications in healthcare, cybersecurity policies, social engineering, and cognitive science, where I have explored how human reasoning, problem-solving, and decision-making can be represented through computational models.',
      'These experiences have broadened my understanding of software engineering, system security, and the application of artificial intelligence to complex computational problems.',
    ],
    highlights: [],
    images: [
      {
        src: 'images/georgia-tech/power-grid.webp',
        alt: 'Grid Simulator app showing the Billing Cycle page: revenue, power rate, customer and consumption totals, and a customer billing table.',
        title: 'Power Grid Management System',
        caption: 'A full-stack application built with Java, Spring Boot, React, and MongoDB to simulate and manage a power grid system. Beyond development, the project also involved software architecture planning, system design, and the creation of Unified Modeling Language (UML) diagrams.',
      },
      {
        src: 'images/georgia-tech/arc-agi.webp',
        alt: 'Two ARC-AGI example puzzles: an L shape rotated 90 degrees clockwise, and a blue and yellow square pattern with its colors swapped.',
        title: 'ARC-AGI Puzzle-Solving AI Agent',
        caption: 'Examples of ARC-AGI-style puzzles solved by my Python-based AI agent. The agent analyzed training examples to identify the appropriate transformation function and applied it to unseen input grids to generate the correct output grids.',
      },
      {
        src: 'images/georgia-tech/med-inventory.webp',
        alt: 'Med Inventory app dashboard with live metrics for total stock, items to reorder soon, items with no stock, and expired or expiring medications.',
        title: 'Medical Inventory Management System',
        caption: 'A React-based application featuring medication inventory management, RxNorm medication codes, expiration tracking, accessibility features, and a rule-based AI chatbot.',
      },
      {
        src: 'images/georgia-tech/phishing-sim.webp',
        alt: 'Mock job posting page for a Principal Platform Engineer role, made for a classroom phishing simulation.',
        title: 'Cybersecurity & Social Engineering Simulation',
        caption: 'A mock landing page our team created as part of a controlled academic phishing simulation. It was designed to imitate a legitimate job opportunity and demonstrate how malicious actors could use social engineering to deceive users. The simulation was conducted solely for educational purposes.',
      },
    ],
  },
  {
    id: 'ripleys',
    starLabel: ['Ripley’s'],
    position: { desktop: { x: 66, y: 50 }, mobile: { x: 68, y: 49 } },
    title: 'Ripley’s Believe It or Not!',
    role: 'Junior Web Designer',
    headline: 'Web design and development for a global brand',
    summary:
      'I contributed to the design and maintenance of large-scale web experiences supporting over 80 attractions worldwide.',
    skills: [
      { label: 'Web Design & Development', icon: 'code' },
      { label: 'HTML/CSS Email Development', icon: 'mail' },
      { label: 'Content Management Systems', icon: 'database' },
      { label: 'Responsive Design', icon: 'devices' },
    ],
    body: [
      'As a Junior Web Designer at Ripley’s Believe It or Not!, I designed, managed, and maintained web pages using Directus, a headless content management system (CMS).',
      'I contributed to promotional campaigns such as Shark Week and Canada Day, creating custom landing pages and HTML/CSS emails while supporting SMS campaigns. I also created landing pages for internal company events and forms to collect feedback. I collaborated with different departments to implement website enhancements, optimize responsive layouts, and improve the overall user experience.',
      'Beyond my web-related responsibilities, I worked with the marketing team and appeared in several of their promotional videos.',
    ],
    highlights: [],
    images: [
      {
        src: 'images/ripleys/ripleys-locations.webp',
        alt: 'The Ripley’s website’s Explore our Locations page, with attraction cards on the left and a map of locations across North America on the right.',
        title: 'Ripley’s Website',
        caption: 'The Ripley’s website, where I contributed to web design, content management, and maintenance across over 80 attractions worldwide.',
        href: 'https://www.ripleys.com/',
      },
      {
        src: 'images/ripleys/shark-week.webp',
        alt: 'Shark Week landing page for Ripley’s Aquarium of Myrtle Beach, with sharks swimming over a reef in the header.',
        title: 'Shark Week Landing Page',
        caption: 'A Shark Week landing page I created for Ripley’s Aquarium of Myrtle Beach, in partnership with the Discovery Channel.',
      },
      {
        src: 'images/ripleys/canada-day.webp',
        alt: 'Canada Day promotion page for Ripley’s Aquarium of Canada, with a red maple leaf header.',
        title: 'Canada Day Landing Page',
        caption: 'A Canada Day landing page I created for Ripley’s Aquarium of Canada.',
      },
    ],
    embed: {
      src: 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7407217633978241025?collapsed=1',
      title: 'LinkedIn post: a montage of Ripley’s marketing videos I appeared in',
      heading: 'Ripley’s Marketing Videos',
      caption: 'A quick montage of Ripley’s marketing videos I appeared in, posted on LinkedIn.',
      height: 875,
    },
  },
  {
    id: 'ucf',
    starLabel: ['UCF (B.A.)'],
    position: { desktop: { x: 48, y: 71 }, mobile: { x: 50, y: 70 } },
    title: 'University of Central Florida',
    shortTitle: 'UCF',
    role: 'Bachelor of Arts in Digital Media',
    detail: 'Web Development Focus · Minor in Film',
    headline: 'Building the foundation of my career',
    summary:
      'At UCF, I developed my technical skills in software development while building a strong understanding of design and user experience.',
    skills: [
      { label: 'Full-Stack Web Development', icon: 'code' },
      { label: 'Relational & Non-Relational Databases', icon: 'database' },
      { label: 'Mobile Application Development', icon: 'phone' },
      { label: 'Responsive Web Design', icon: 'devices' },
      { label: 'UI/UX Design & Prototyping', icon: 'layout' },
    ],
    body: [
      'Throughout my undergraduate studies, I gained experience with technologies such as HTML, CSS, JavaScript, React, React Native, Node.js, and database management systems. I learned how to build responsive websites, develop full-stack applications, and design intuitive digital experiences.',
      'One of the highlights of my undergraduate experience was serving as Lead Full-Stack Developer on my senior capstone project, Thriftly, an e-commerce platform for thrifted and upcycled clothing. I worked on both the frontend and backend of the application while also taking on a leadership role in the design of its high-fidelity prototype.',
      'I graduated Summa Cum Laude with a 3.98 GPA, having earned multiple President’s Honor Roll distinctions and a full-ride Florida Bright Futures Scholarship.',
    ],
    highlights: [],
    images: [
      {
        src: 'images/ucf/graduation.webp',
        alt: 'Juan in a cap and gown with a gold Summa Cum Laude cord and UCF stole, holding his diploma in front of a UCF Alumni backdrop.',
        title: 'UCF Graduation',
        caption: 'Celebrating the completion of my bachelor’s degree in May 2025.',
      },
      {
        src: 'images/ucf/thriftly-home.webp',
        alt: 'Thriftly home page with tiles for Upcycled, Thrift Collection, On Sale and New Additions, and a "Why shop with us?" section.',
        title: 'Thriftly Homepage',
        caption: 'Thriftly, a full-stack e-commerce platform for thrifted and upcycled clothing. As Lead Full-Stack Developer, I contributed to both frontend and backend development using HTML, CSS, JavaScript, Bootstrap, Node.js, Express.js, and MySQL. The project spanned two semesters, progressing from initial concept and high-fidelity Figma prototyping in the first semester to the development of a fully functional website in the second semester.',
      },
      {
        src: 'images/ucf/thriftly-products.webp',
        alt: 'Thriftly women’s thrift page with a Sort by Price button and a grid of clothing items with names and prices.',
        title: 'Thriftly Product Inventory',
        caption: 'The product inventory page featured dynamically loaded products from a MySQL database, clothing categories, price filters, and shopping cart functionality.',
      },
    ],
  },
  {
    id: 'early-work',
    starLabel: ['Early Work'],
    position: { desktop: { x: 22, y: 90 }, mobile: { x: 20, y: 91 } },
    title: 'Early Work',
    role: 'Freelance Web Design & Digital Services',
    headline: 'Where it all started',
    summary:
      'I began applying my technical skills to real-world projects, helping small businesses establish and strengthen their online presence.',
    skills: [
      { label: 'Web Design & Development', icon: 'code' },
      { label: 'Digital Marketing', icon: 'megaphone' },
      { label: 'Branding', icon: 'pen' },
      { label: 'Business Solutions', icon: 'store' },
    ],
    body: [
      'Through my freelance brand, My Design USA, I worked with small businesses and independent professionals across various industries, including mechanics, car dealerships, healthcare providers, and financial advisors. I helped them establish and strengthen their online presence through website development, digital marketing, and branding.',
      'I pursued freelance work alongside my academic and professional development, applying my knowledge to real-world projects. Working directly with business owners taught me to understand their needs and develop practical digital solutions, laying the foundation for my career in web development and software engineering.',
    ],
    highlights: [],
    images: [
      {
        src: 'images/early-work/my-design-usa.webp',
        alt: 'My Design USA “Sobre Nosotros” (About Us) page in Spanish, with a description of the brand and a black-and-white graduation photo of Juan.',
        title: 'My Design USA',
        caption: 'My independent freelance brand, created to help small businesses establish their online presence through web design, branding, and digital services.',
        href: 'https://coffeecornersite.my.canva.site/my-design-usa',
      },
      {
        src: 'images/early-work/genuine-auto-sale.webp',
        alt: 'Genuine Auto Sale website home page, with a banner of cars, a featured blue sedan, and English and Spanish taglines.',
        title: 'Genuine Auto Sale',
        caption: 'A bilingual website designed for a local car dealership to showcase its vehicle inventory and business information.',
      },
      {
        src: 'images/early-work/pinnacle-legacy-advisors.webp',
        alt: 'Pinnacle Legacy Advisors page titled “What is NIL?”, with an explanation of name, image and likeness next to a photo of a football player catching a pass.',
        title: 'Pinnacle Legacy Advisors',
        caption: 'A website designed for a financial advisory firm serving college football players, with a focus on Name, Image, and Likeness (NIL) opportunities and financial education.',
      },
    ],
  },
]
