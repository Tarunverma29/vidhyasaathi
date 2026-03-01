'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiHome, FiCamera, FiMessageCircle, FiCalendar, FiSearch, FiFileText, FiMenu, FiX } from 'react-icons/fi';

const navItems = [
    { href: '/', label: 'Home', icon: <FiHome />, section: 'main' },
    { href: '/snap-learn', label: 'Snap & Learn', icon: <FiCamera />, badge: 'Vision AI', section: 'features' },
    { href: '/tutor', label: 'AI Tutor', icon: <FiMessageCircle />, badge: 'Chat', section: 'features' },
    { href: '/study-planner', label: 'Study Planner', icon: <FiCalendar />, badge: 'SM-2', section: 'features' },
    { href: '/research', label: 'Research Copilot', icon: <FiSearch />, section: 'tools' },
    { href: '/feedback', label: 'Assignment Feedback', icon: <FiFileText />, section: 'tools' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const sections = {
        main: 'Navigate',
        features: 'AI Features',
        tools: 'Tools',
    };

    const groupedItems = {};
    navItems.forEach((item) => {
        if (!groupedItems[item.section]) groupedItems[item.section] = [];
        groupedItems[item.section].push(item);
    });

    return (
        <>
            <button
                className="mobile-toggle"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation"
            >
                {mobileOpen ? <FiX /> : <FiMenu />}
            </button>

            <div
                className={`mobile-overlay ${mobileOpen ? 'open' : ''}`}
                onClick={() => setMobileOpen(false)}
            />

            <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <div className="sidebar-logo-icon">📚</div>
                        <div>
                            <div className="sidebar-logo-text">VidyaSaathi</div>
                            <span className="sidebar-logo-badge">AI POWERED</span>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav" aria-label="Main navigation">
                    {Object.entries(groupedItems).map(([section, items]) => (
                        <div key={section}>
                            <div className="nav-section-label">{sections[section]}</div>
                            {items.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`nav-link ${pathname === item.href ? 'active' : ''}`}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    <span className="nav-link-icon">{item.icon}</span>
                                    <span>{item.label}</span>
                                    {item.badge && <span className="nav-link-badge">{item.badge}</span>}
                                </Link>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <p className="sidebar-footer-text">
                        Built with <span>❤️</span> for AMD Slingshot
                    </p>
                </div>
            </aside>
        </>
    );
}
