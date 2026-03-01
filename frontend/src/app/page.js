import Link from 'next/link';
import { FiCamera, FiMessageCircle, FiCalendar, FiSearch, FiFileText, FiArrowRight, FiGlobe, FiShield, FiZap } from 'react-icons/fi';

const features = [
  {
    href: '/snap-learn',
    icon: <FiCamera />,
    iconClass: 'icon-purple',
    title: 'Snap & Learn',
    description: 'Take a photo of any textbook, whiteboard, or notes. Get instant explanations in your language.',
  },
  {
    href: '/tutor',
    icon: <FiMessageCircle />,
    iconClass: 'icon-pink',
    title: 'AI Tutor',
    description: 'Chat with your personal AI tutor. Ask anything, get patient, step-by-step explanations.',
  },
  {
    href: '/study-planner',
    icon: <FiCalendar />,
    iconClass: 'icon-teal',
    title: 'Smart Study Planner',
    description: 'AI-powered spaced repetition flashcards, mastery tracking, and exam readiness scores.',
  },
  {
    href: '/research',
    icon: <FiSearch />,
    iconClass: 'icon-blue',
    title: 'Research Copilot',
    description: 'Find academic papers, auto-generate citations in APA/IEEE/MLA, and organize your notes.',
  },
  {
    href: '/feedback',
    icon: <FiFileText />,
    iconClass: 'icon-yellow',
    title: 'Assignment Feedback',
    description: 'Get rubric-aware feedback on essays, code, and lab reports with improvement suggestions.',
  },
];

const stats = [
  { value: '10+', label: 'Indian Languages' },
  { value: '5', label: 'AI Features' },
  { value: '100%', label: 'Free to Use' },
  { value: '∞', label: 'Learning Potential' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          Powered by Google Gemini AI
        </div>
        <h1 className="hero-title">
          Your AI Learning<br />
          <span className="hero-title-gradient">Companion</span>
        </h1>
        <p className="hero-subtitle">
          Every student deserves a genius friend who speaks their language.
          Snap, learn, and master — in Hindi, Tamil, Telugu, and 8 more Indian languages.
        </p>
        <div className="hero-actions">
          <Link href="/snap-learn" className="btn btn-primary btn-lg">
            <FiCamera /> Start Learning
            <FiArrowRight />
          </Link>
          <Link href="/tutor" className="btn btn-secondary btn-lg">
            <FiMessageCircle /> Chat with Tutor
          </Link>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-item">
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Features Grid */}
      <section className="features-grid">
        {features.map((feature) => (
          <Link key={feature.href} href={feature.href} style={{ textDecoration: 'none' }}>
            <div className="glass-card feature-card" style={{ height: '100%' }}>
              <div className={`feature-card-icon ${feature.iconClass}`}>
                {feature.icon}
              </div>
              <h3 className="feature-card-title">{feature.title}</h3>
              <p className="feature-card-description">{feature.description}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Why VidyaSaathi */}
      <section style={{ padding: '0 40px 60px' }}>
        <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '24px', fontFamily: 'Outfit, sans-serif' }}>
            Why <span style={{ background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>VidyaSaathi</span>?
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px', maxWidth: '800px', margin: '0 auto' }}>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}><FiGlobe /></div>
              <h4 style={{ marginBottom: '8px', fontSize: '16px' }}>Multilingual</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Learn in your mother tongue — Hindi, Tamil, Telugu, Bengali & more</p>
            </div>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}><FiZap /></div>
              <h4 style={{ marginBottom: '8px', fontSize: '16px' }}>AI-Powered</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Google Gemini AI understands images, text, and context deeply</p>
            </div>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}><FiShield /></div>
              <h4 style={{ marginBottom: '8px', fontSize: '16px' }}>Free & Accessible</h4>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Zero cost, screen-reader friendly, works on any device</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
