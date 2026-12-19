import React from 'react';
import ReactDOM from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail, MapPin, Moon, Sun, GraduationCap, Sparkles, Gamepad2, Music2, Palette, Mountain, X, ZoomIn } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { profile, skills, experience, projects, publications, artwork } from './data';
import './style.css';

function TypingHeadline({ text }: { text: string }) {
  const [visible, setVisible] = useState(0);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(timer);
      setVisible(motion.matches ? text.length : 0);
      if (motion.matches) return;
      let count = 0;
      timer = setInterval(() => {
        count += 1;
        setVisible(count);
        if (count >= text.length) clearInterval(timer);
      }, 110);
    };
    start();
    motion.addEventListener('change', start);
    return () => {
      clearInterval(timer);
      motion.removeEventListener('change', start);
    };
  }, [text]);
  const accentStart = text.split(' ').slice(0, 3).join(' ').length + 1;
  return <h1 aria-label={text} className="typing-headline">
    <span aria-hidden="true">{Array.from(text).map((char, index) =>
      <span key={index} className={`${index >= accentStart ? 'gradient-text ' : ''}${index >= visible ? 'typing-hidden' : ''}${index === visible - 1 && visible < text.length ? ' typing-current' : ''}`}>{char}</span>
    )}</span>
  </h1>;
}

const interests = [
  { label: 'Gaming', Icon: Gamepad2 },
  { label: 'Music', Icon: Music2 },
  { label: 'Art', Icon: Palette },
  { label: 'Hiking', Icon: Mountain },
];

function InterestPortrait() {
  const [open, setOpen] = useState(false);
  return <div className="interest-portrait" data-pinned={open}>
    <button className="portrait-button" type="button" aria-label="Discover my interests in gaming, music, art, and hiking" aria-pressed={open} onClick={() => setOpen(!open)}>
      <img src={`${import.meta.env.BASE_URL}joy%20headshot.JPG`} alt="Joy Chang" loading="lazy"/>
    </button>
    <ul className="interest-icons" aria-hidden="true">{interests.map(({ label, Icon }) => <li key={label}><Icon size={19}/>{label}</li>)}</ul>
  </div>;
}

function ArtworkGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);
  return <>
    <div className="artwork-grid">{artwork.map((piece, index) => <figure className="artwork-piece" key={piece.image}>
      <button className="artwork-image" type="button" aria-label={`Enlarge ${piece.title}, ${piece.alt}`} onClick={() => { setSelected(index); dialog.current?.showModal(); }}>
        <img src={`${import.meta.env.BASE_URL}${piece.image}`} alt={piece.alt} loading="lazy"/>
        <span className="artwork-zoom"><ZoomIn size={18}/> View artwork</span>
      </button>
      <figcaption><h3>{piece.title}</h3><p>{piece.medium}</p></figcaption>
    </figure>)}</div>
    <dialog className="artwork-dialog" aria-labelledby="artwork-title" aria-describedby="artwork-description" ref={dialog} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button className="dialog-close" type="button" aria-label="Close artwork" onClick={() => dialog.current?.close()}><X size={24}/></button>
      <img src={`${import.meta.env.BASE_URL}${artwork[selected].image}`} alt={artwork[selected].alt}/>
      <h3 id="artwork-title">{artwork[selected].title}</h3><p id="artwork-description">{artwork[selected].alt}</p>
    </dialog>
  </>;
}

function OceanBubbles({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const context = surface.getContext('2d');
    if (!context) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -1000, y: -1000 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let shapes: { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number; size: number; angle: number }[] = [];
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = width * ratio;
      surface.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      shapes = Array.from({ length: Math.min(38, Math.floor(width / 30)) }, (_, index) => {
        const x = ((index * 0.61803398875 + 0.12) % 1) * width;
        const y = ((index * 0.41421356237 + 0.2) % 1) * height;
        return { x, y, homeX: x, homeY: y, vx: 0, vy: 0, size: 3 + index % 9, angle: index };
      });
    };
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(surface).color;
      context.lineWidth = 1;
      for (const shape of shapes) {
        const dx = shape.x - pointer.x;
        const dy = shape.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (!paused && !motion.matches && distance < 150) {
          const force = (1 - distance / 150) * 2.4;
          shape.vx += dx / Math.max(distance, 1) * force;
          shape.vy += dy / Math.max(distance, 1) * force;
        }
        const drift = (paused || motion.matches) ? 0 : Math.sin(time / 2400 + shape.angle) * 7;
        shape.vx = (shape.vx + (shape.homeX + drift - shape.x) * 0.012) * 0.88;
        shape.vy = (shape.vy + (shape.homeY + drift - shape.y) * 0.012) * 0.88;
        shape.x += shape.vx;
        shape.y += shape.vy;
        context.save();
        context.translate(shape.x, shape.y);
        context.rotate(shape.angle + (shape.x - shape.homeX) * 0.012);
        context.beginPath();
        context.arc(0, 0, shape.size, 0, Math.PI * 2);
        context.stroke();
        context.beginPath();
        context.arc(0, 0, shape.size * 0.65, Math.PI * 1.1, Math.PI * 1.55);
        context.stroke();
        context.restore();
      }
      if (!paused && !motion.matches && !document.hidden) frame = window.requestAnimationFrame(draw);
    };
    const restart = () => {
      window.cancelAnimationFrame(frame);
      resize();
      draw(performance.now());
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const leave = () => { pointer.x = -1000; pointer.y = -1000; };
    restart();
    window.addEventListener('resize', restart);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', restart);
    motion.addEventListener('change', restart);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', restart);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', restart);
      motion.removeEventListener('change', restart);
    };
  }, [paused]);
  return <canvas className="drifting-shapes" ref={canvas} aria-hidden="true"/>;
}

function LuckyKnot() {
  const [swinging, setSwinging] = useState(false);
  return <div className="knot-keepsake" data-active={swinging}>
    <button className="knot-button" type="button" aria-label="Swing the Chinese knot — I make these by hand" onClick={() => setSwinging(value => !value)}>
      <span className="lucky-knot" data-swinging={swinging} onAnimationEnd={event => { if (event.target === event.currentTarget) setSwinging(false); }} aria-hidden="true">
        <span className="knot-hanger"/>
        <span className="knot-weave">{Array.from({ length: 4 }, (_, index) => <i key={index}/>)}</span>
        <span className="knot-bead"/>
        <span className="knot-tassel">{Array.from({ length: 15 }, (_, index) => <i key={index} style={{ '--strand': index, '--strand-length': `${54 + index % 4 * 2}px` } as React.CSSProperties}/>)}</span>
      </span>
    </button>
  </div>;
}

function App() {
  useEffect(() => {
    let frame = 0;
    const updateScrollFeedback = () => {
      frame = 0;
      const strength = 5 + Math.min(window.scrollY / 900, 1) * 5;
      document.documentElement.style.setProperty('--grid-strength', `${strength}%`);
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight)) : 0;
      document.documentElement.style.setProperty('--reading-progress', String(progress));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollFeedback);
    };
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(document.body);
    updateScrollFeedback();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
      window.cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty('--grid-strength');
      document.documentElement.style.removeProperty('--reading-progress');
    };
  }, []);
  const [dark, setDark] = useState(() => localStorage.getItem('portfolio-theme') === 'dark');
  const [menu, setMenu] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => { document.documentElement.dataset.motion = paused ? 'paused' : 'enabled'; }, [paused]);
  const [filter, setFilter] = useState('All');
  const categories = ['All', ...new Set(projects.map(project => project.category))];
  const visibleProjects = projects.filter(project => filter === 'All' || project.category === filter);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light'); }, [dark]);
  const nav = ['About', 'Experience', 'Projects', 'Publications', 'Artwork', 'Contact'];
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <OceanBubbles paused={paused}/>
    <header className="site-header"><div className="nav-wrap"><a className="logo" href="#home">{profile.initials}<span>.</span></a><nav className={menu ? 'nav open' : 'nav'} aria-label="Main navigation">{nav.map(item => <a key={item} href={'#' + item.toLowerCase()} onClick={() => setMenu(false)}>{item}</a>)}</nav><div className="nav-actions"><button className="motion-toggle" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button><button className="icon-button" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>{dark ? <Sun size={19}/> : <Moon size={19}/>}</button><button className="menu-button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Toggle navigation">{menu ? 'Close' : 'Menu'}</button></div></div><div className="scroll-progress" aria-hidden="true"><div/></div></header>
    <main id="main-content" tabIndex={-1}>
      <section className="hero" id="home"><div className="hero-content"><TypingHeadline text={profile.headline}/><p className="hero-subtitle">{profile.intro}</p><div className="hero-actions"><a className="btn primary" href="#projects">Explore my work <ArrowUpRight size={17}/></a><a className="btn secondary" href={profile.resume} target="_blank" rel="noreferrer">My Resume <Download size={17}/></a></div><div className="socials"><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={21}/></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={21}/></a><a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={21}/></a><span className="social-divider"/><span><MapPin size={15}/> {profile.location}</span></div></div><div className="ocean-scene" onPointerMove={event => {
        if (paused || event.pointerType === 'touch') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty('--tilt-x', `${(event.clientY - bounds.top - bounds.height / 2) / 35}deg`);
        event.currentTarget.style.setProperty('--tilt-y', `${(event.clientX - bounds.left - bounds.width / 2) / -35}deg`);
      }} onPointerLeave={event => {
        event.currentTarget.style.setProperty('--tilt-x', '0deg');
        event.currentTarget.style.setProperty('--tilt-y', '0deg');
      }}>
        <figure className="hero-photo"><span className="ferry-pushpin" aria-hidden="true"><span className="pin-needle"/><span className="pin-body"/><span className="pin-cap"/></span><div className="hero-knot"><LuckyKnot/></div><img src={`${import.meta.env.BASE_URL}ferry.jpg`} alt="Ocean view from a ferry near Seattle"/><figcaption><MapPin size={15} aria-hidden="true"/> {profile.location}</figcaption></figure>
        <p className="ferry-note">A little luck, hand-tied.<small lang="zh-Hant">中國結</small></p>
      </div><a className="scroll-cue" href="#about">A little more about me <ArrowDown size={14}/></a></section>
      <section className="section section-muted" id="about"><div className="container"><SectionTitle num="01" title="About me" kicker="A LITTLE INTRODUCTION"/><div className="about-grid"><div><div className="portrait-keepsake"><span className="shared-thumbtack" aria-hidden="true"/><InterestPortrait/></div><p className="body-copy">{profile.about}</p><div className="about-facts"><div><GraduationCap size={19}/><span>{profile.university} · Class of 2028</span></div><div><MapPin size={19}/><span>{profile.location}</span></div></div></div><div className="skill-panels">{skills.map(s => <div className="skill-group" key={s.group}><h4>{s.group}</h4><div className="tags">{s.items.map(t => <span className="tag" key={t}>{t}</span>)}</div></div>)}</div></div></div></section>
      <section className="section" id="experience"><div className="container"><SectionTitle num="02" title="Experience" kicker="WHERE I'VE WORKED"/><div className="timeline">{experience.map((e,i) => <article className="timeline-item" key={i}><div className="timeline-dot"/><div className="timeline-date">{e.date}</div><div className="timeline-body"><h3>{e.role}</h3><p className="org">{e.org}</p><p>{e.description}</p><div className="tags">{e.tags.map(t => <span className="tag" key={t}>{t}</span>)}</div></div></article>)}</div></div></section>
      <section className="section section-muted" id="projects"><div className="container"><SectionTitle num="03" title="Projects" kicker="THINGS I'VE BUILT"/><div className="project-filters" role="group" aria-label="Filter projects">{categories.map(category => <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)}>{category}</button>)}</div><p className="project-count" role="status">Showing {visibleProjects.length} projects</p><div className="project-grid">{visibleProjects.map((p,i) => <article className="project-card" key={`${p.title}-${i}`}><div className="project-top"><span className="project-index">0{i+1} / {p.category}</span><Sparkles size={21}/></div><h3>{p.title}</h3><p>{p.description}</p><div className="tags">{p.tags.map(t => <span className="tag" key={t}>{t}</span>)}</div><div className="project-links">{p.github && <a href={p.github} target="_blank" rel="noreferrer"><Github size={16}/> Code <ArrowUpRight size={14}/></a>}{p.demo && <a href={p.demo} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={14}/></a>}{!p.github && !p.demo && <span className="muted-note">Links coming soon</span>}</div></article>)}</div></div></section>
      <section className="section" id="publications"><div className="container"><SectionTitle num="04" title="Publications" kicker="RESEARCH & WRITING"/>{publications.map(p => <article className="publication" key={p.title}><div><div className="eyebrow small">{p.detail}</div><h3>{p.title}</h3><p>{p.venue}</p></div>{p.link && <a href={p.link} target="_blank" rel="noreferrer" className="pub-link" aria-label="Read publication"><ArrowUpRight/></a>}</article>)}</div></section>
      <section className="section" id="artwork"><div className="container"><SectionTitle num="05" title="Artwork" kicker="PAINTINGS & PERSONAL WORK"/><ArtworkGallery/></div></section>
      <section className="section contact-section" id="contact"><div className="container contact-inner"><div className="eyebrow">05 / LET'S CONNECT</div><h3>I'm always open to interesting projects, research collaborations, and new opportunities.<br/></h3><div className="contact-socials"><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={24}/></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={24}/></a><a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={24}/></a></div><p>Please don't hesitate to reach out!</p></div></section>
    </main>
  </>;
}
function SectionTitle({num,title,kicker}:{num:string,title:string,kicker:string}) { return <div className="section-heading"><div className="eyebrow">{num} / {kicker}</div><h2>{title}<span className="dot">.</span></h2></div>; }
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
