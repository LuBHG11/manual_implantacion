import React, { useState, useEffect } from 'react';
import { manualPages } from './manualPages';

function App() {
  const [current, setCurrent] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const activePage = manualPages[current];

  // Scroll to top, populate TOC, and hook images
  useEffect(() => {
    // Scroll viewport to top
    const viewport = document.getElementById('viewport');
    if (viewport) {
      viewport.scrollTo({ top: 0, behavior: 'instant' });
    }

    // Populate Table of Contents if we are on the TOC page
    const tocList = document.getElementById('tocList');
    if (tocList) {
      tocList.innerHTML = '';
      manualPages.forEach((p, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${p.num !== '—' ? p.num + '. ' : ''}${p.label}</span><span style="font-family:'IBM Plex Mono',monospace;color:var(--ink-soft);font-size:11px;">${i + 1}</span>`;
        li.addEventListener('click', () => setCurrent(i));
        tocList.appendChild(li);
      });
    }

    // Hook image onerror fallbacks on the active section
    const activeSection = document.querySelector('.page.active');
    if (activeSection) {
      const images = activeSection.querySelectorAll('img');
      images.forEach(img => {
        const fallbackEl = img.nextElementSibling;
        const isFallback = fallbackEl && fallbackEl.classList.contains('img-fallback');

        img.onerror = () => {
          img.style.display = 'none';
          if (isFallback) {
            fallbackEl.style.display = 'flex';
          }
        };

        // If it's already failed
        if (img.complete && img.naturalWidth === 0) {
          img.style.display = 'none';
          if (isFallback) {
            fallbackEl.style.display = 'flex';
          }
        }
      });
    }
  }, [current]);

  // Sidebar scrolling to active item
  useEffect(() => {
    const activeItem = document.querySelector('.nav-item.active');
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [current]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        setCurrent(prev => Math.min(prev + 1, manualPages.length - 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrent(prev => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderNavGroups = () => {
    const groups = [];
    let lastGroup = null;

    const dotColor = {
      front: '#c79a3c',
      admin: '#1f473e',
      analista: '#a9762f',
      entidad: '#28564f',
      deudor: '#8a2e39',
      back: '#8a7a5c'
    };

    // Filter pages based on search query
    const filteredPages = manualPages
      .map((p, idx) => ({ ...p, originalIndex: idx }))
      .filter(p => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          p.label.toLowerCase().includes(query) ||
          p.group.toLowerCase().includes(query) ||
          (p.num && p.num.toLowerCase().includes(query))
        );
      });

    if (filteredPages.length === 0) {
      return (
        <div style={{ padding: '24px 16px', color: 'rgba(233, 228, 212, 0.45)', fontSize: '13px', textAlign: 'center' }}>
          No se encontraron secciones
        </div>
      );
    }

    filteredPages.forEach((p) => {
      const idx = p.originalIndex;
      if (p.group !== lastGroup) {
        groups.push(
          <div key={`group-title-${p.group}`} className="nav-group-title">
            {p.group}
          </div>
        );
        lastGroup = p.group;
      }

      groups.push(
        <div
          key={`nav-item-${idx}`}
          className={`nav-item ${idx === current ? 'active' : ''}`}
          style={{ '--dot': dotColor[p.role] || '#c79a3c' }}
          onClick={() => {
            setCurrent(idx);
            setSidebarOpen(false);
          }}
        >
          <span className="nav-dot"></span>
          <span className="n">{p.num !== '—' ? p.num : ''}</span>
          <span>{p.label}</span>
        </div>
      );
    });

    return groups;
  };

  return (
    <div className="app">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} id="sidebar">
        <div className="brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img
              src="https://camaraica.org.pe/wp-content/uploads/2026/03/LOGO-FULL-COLOR-scaled.webp"
              alt="Logo"
              style={{
                width: '50px',
                height: '50px',
                objectFit: 'contain',
                borderRadius: '50%',
                border: '2px solid var(--gold)',
                backgroundColor: '#fff',
                padding: '2px'
              }}
            />
            <div className="brand-text">
              <h1 style={{ fontSize: '15px', color: '#f5f1e2', margin: 0, fontWeight: 600, lineHeight: 1.25 }}>
                Manual de Implantación
              </h1>
            </div>
          </div>
        </div>
        <div className="sidebar-search">
          <div className="search-box">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="search-icon">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Buscar sección..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <nav className="nav-scroll" id="navScroll">
          {renderNavGroups()}
        </nav>
        <div className="sidebar-foot">
          <span>v1.0 · Jul 2026</span>
          <span>
            {String(current + 1).padStart(2, '0')} / {String(manualPages.length).padStart(2, '0')}
          </span>
        </div>
      </aside>

      <main className="main">
        <div className="viewport" id="viewport">
          <div className="topbar">
            <button
              className="toggle-btn"
              id="toggleSidebar"
              onClick={() => setSidebarOpen(prev => !prev)}
            >
              ☰
            </button>
            <div className="breadcrumb" id="breadcrumb">
              {activePage.group} · {activePage.label}
            </div>
            <div className="progress-wrap">
              <div
                className="progress-bar"
                id="progressBar"
                style={{ width: `${((current + 1) / manualPages.length) * 100}%` }}
              ></div>
            </div>
            <div className="folio-count" id="folioCount">
              {String(current + 1).padStart(2, '0')} / {String(manualPages.length).padStart(2, '0')}
            </div>
          </div>

          <div id="pagesRoot">
            <section
              className="page active"
              style={{ '--accent': `var(--${activePage.role})` }}
              dangerouslySetInnerHTML={{ __html: activePage.content }}
            />
          </div>

          <div className="pager">
            <button
              id="prevBtn"
              disabled={current === 0}
              onClick={() => setCurrent(prev => prev - 1)}
            >
              <span className="lbl">← Anterior</span>
              <span className="txt" id="prevTxt">
                {current > 0 ? manualPages[current - 1].label : '—'}
              </span>
            </button>
            <button
              id="nextBtn"
              className="next-btn"
              disabled={current === manualPages.length - 1}
              onClick={() => setCurrent(prev => prev + 1)}
            >
              <span className="lbl">Siguiente →</span>
              <span className="txt" id="nextTxt">
                {current < manualPages.length - 1 ? manualPages[current + 1].label : '—'}
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
