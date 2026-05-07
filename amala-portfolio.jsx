import { useState, useEffect, useRef } from "react";

const NAV_ITEMS = ["About", "Education", "Experience", "Research", "Skills", "Contact"];

const TYPING_TEXTS = [
  "HR & Organizational Psychology Enthusiast",
  "Future HR Strategist",
  "Human Behavior Researcher",
  "AI × Psychology × HR Pioneer",
];

function useTypingEffect(texts, speed = 60, pause = 1800) {
  const [display, setDisplay] = useState("");
  const [textIdx, setTextIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[textIdx];
    let timeout;
    if (!deleting && charIdx < current.length) {
      timeout = setTimeout(() => setCharIdx(c => c + 1), speed);
    } else if (!deleting && charIdx === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx(c => c - 1), speed / 2);
    } else {
      setDeleting(false);
      setTextIdx(i => (i + 1) % texts.length);
    }
    setDisplay(current.slice(0, charIdx));
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, textIdx, texts, speed, pause]);

  return display;
}

function useIntersection(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function AnimSection({ children, className = "" }) {
  const [ref, visible] = useIntersection();
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(40px)",
      transition: "opacity 0.8s cubic-bezier(.16,1,.3,1), transform 0.8s cubic-bezier(.16,1,.3,1)"
    }}>
      {children}
    </div>
  );
}

function Orb({ style }) {
  return (
    <div style={{
      position: "absolute",
      borderRadius: "50%",
      filter: "blur(80px)",
      pointerEvents: "none",
      zIndex: 0,
      ...style
    }} />
  );
}

function GlassCard({ children, style = {}, className = "" }) {
  return (
    <div className={className} style={{
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.09)",
      borderRadius: 20,
      backdropFilter: "blur(18px)",
      boxShadow: "0 8px 48px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)",
      ...style
    }}>
      {children}
    </div>
  );
}

function StatCounter({ end, label }) {
  const [count, setCount] = useState(0);
  const [ref, visible] = useIntersection(0.3);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = Math.ceil(end / 40);
    const t = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(t); }
      else setCount(start);
    }, 35);
    return () => clearInterval(t);
  }, [visible, end]);
  return (
    <div ref={ref} style={{ textAlign: "center" }}>
      <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: -2, background: "linear-gradient(135deg, #a8c8ff, #7eeeff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{count}+</div>
      <div style={{ color: "#8899aa", fontSize: 13, fontFamily: "'Outfit', sans-serif", marginTop: 4, letterSpacing: 1, textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

function SkillBar({ label, pct }) {
  const [ref, visible] = useIntersection(0.2);
  return (
    <div ref={ref} style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
        <span style={{ color: "#ccd6f6", fontSize: 13, fontFamily: "'Outfit', sans-serif" }}>{label}</span>
        <span style={{ color: "#7eaaff", fontSize: 12 }}>{pct}%</span>
      </div>
      <div style={{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          borderRadius: 99,
          background: "linear-gradient(90deg, #4f8cff, #7eeeff)",
          width: visible ? `${pct}%` : "0%",
          transition: "width 1.2s cubic-bezier(.16,1,.3,1)",
          boxShadow: "0 0 12px #4f8cff88"
        }} />
      </div>
    </div>
  );
}

function Particles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const pts = Array.from({ length: 80 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      o: Math.random() * 0.5 + 0.1
    }));
    let raf;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(120,180,255,${p.o})`;
        ctx.fill();
      });
      pts.forEach((a, i) => pts.slice(i + 1).forEach(b => {
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(100,160,255,${0.12 * (1 - dist / 100)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }));
      raf = requestAnimationFrame(draw);
    }
    draw();
    const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

export default function AmalaPortfolio() {
  const typing = useTypingEffect(TYPING_TEXTS);
  const [nav, setNav] = useState(false);
  const [activeSection, setActiveSection] = useState("About");
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const move = e => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  const scrollTo = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setNav(false);
  };

  if (loading) return (
    <div style={{
      position: "fixed", inset: 0, background: "#050810",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 9999,
      fontFamily: "'Cormorant Garamond', serif"
    }}>
      <div style={{
        fontSize: 11, letterSpacing: 8, color: "#4f8cff", textTransform: "uppercase",
        fontFamily: "'Outfit', sans-serif", marginBottom: 32, opacity: 0.7
      }}>LOADING PORTFOLIO</div>
      <div style={{
        width: 200, height: 2, background: "rgba(255,255,255,0.08)", borderRadius: 99, overflow: "hidden"
      }}>
        <div style={{
          height: "100%", background: "linear-gradient(90deg, #4f8cff, #7eeeff)",
          animation: "loadbar 1.6s cubic-bezier(.16,1,.3,1) forwards",
          borderRadius: 99
        }} />
      </div>
      <style>{`@keyframes loadbar{from{width:0%}to{width:100%}}`}</style>
    </div>
  );

  const fonts = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body { overflow-x: hidden; }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #050810; }
    ::-webkit-scrollbar-thumb { background: #4f8cff44; border-radius: 99px; }
    @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
    @keyframes pulse-glow { 0%,100%{box-shadow:0 0 20px #4f8cff44} 50%{box-shadow:0 0 50px #4f8cff88, 0 0 80px #4f8cff22} }
    @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
  `;

  return (
    <div style={{ background: "#050810", color: "#e8f0fe", minHeight: "100vh", fontFamily: "'Outfit', sans-serif", position: "relative" }}>
      <style>{fonts}</style>

      {/* Cursor glow */}
      <div style={{
        position: "fixed", pointerEvents: "none", zIndex: 9998,
        width: 320, height: 320, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(79,140,255,0.06) 0%, transparent 70%)",
        transform: "translate(-50%,-50%)",
        left: cursor.x, top: cursor.y,
        transition: "left 0.12s, top 0.12s"
      }} />

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(5,8,16,0.85)", backdropFilter: "blur(24px)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 5vw", height: 64
      }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, letterSpacing: 1 }}>
          <span style={{ background: "linear-gradient(135deg,#a8c8ff,#7eeeff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AH</span>
          <span style={{ color: "#3d5a80", fontSize: 14, marginLeft: 6, fontFamily: "'Outfit', sans-serif", fontWeight: 400 }}>Portfolio</span>
        </div>
        <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
          {NAV_ITEMS.map(n => (
            <button key={n} onClick={() => scrollTo(n.toLowerCase())}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#8899bb", fontSize: 13, letterSpacing: 0.5, fontFamily: "'Outfit', sans-serif", transition: "color 0.2s", padding: "4px 0" }}
              onMouseEnter={e => e.target.style.color = "#a8c8ff"}
              onMouseLeave={e => e.target.style.color = "#8899bb"}
            >{n}</button>
          ))}
          <button onClick={() => scrollTo("contact")} style={{
            background: "linear-gradient(135deg,#4f8cff,#7eeeff)", border: "none", borderRadius: 99,
            color: "#050810", fontWeight: 700, fontSize: 12, padding: "8px 20px", cursor: "pointer",
            fontFamily: "'Outfit', sans-serif", letterSpacing: 0.5
          }}>Hire Me</button>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero" style={{ minHeight: "100vh", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingTop: 64 }}>
        <Particles />
        <Orb style={{ width: 600, height: 600, background: "radial-gradient(#1a3a6e, transparent)", top: -100, left: -200, opacity: 0.6 }} />
        <Orb style={{ width: 400, height: 400, background: "radial-gradient(#0e4a6e, transparent)", bottom: 0, right: -100, opacity: 0.5 }} />
        <Orb style={{ width: 300, height: 300, background: "radial-gradient(#0a2a5e, transparent)", top: "30%", left: "55%", opacity: 0.4, animation: "float 8s ease-in-out infinite" }} />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 820, padding: "0 24px" }}>
          <div style={{ fontSize: 11, letterSpacing: 6, color: "#4f8cff", textTransform: "uppercase", fontFamily: "'Outfit', sans-serif", marginBottom: 24, opacity: 0.8 }}>
            Welcome to my world
          </div>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: "clamp(52px, 9vw, 100px)",
            fontWeight: 700,
            lineHeight: 1.0,
            letterSpacing: -2,
            marginBottom: 8,
            background: "linear-gradient(135deg, #ffffff 30%, #a8c8ff 70%, #7eeeff 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>
            Amala Harini G
          </h1>
          <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32 }}>
            <span style={{ fontSize: "clamp(14px,2.5vw,22px)", color: "#7eaaff", fontWeight: 300, letterSpacing: 0.5 }}>
              {typing}
              <span style={{ animation: "blink 1s infinite", borderRight: "2px solid #7eaaff", marginLeft: 2, display: "inline-block" }} />
            </span>
          </div>
          <p style={{ fontSize: 15, color: "#7888aa", lineHeight: 1.9, maxWidth: 520, margin: "0 auto 44px", fontWeight: 300 }}>
            MSc HRD Psychology student passionate about bridging human behavior science with modern HR strategy, AI, and organizational excellence.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => scrollTo("about")} style={{
              background: "linear-gradient(135deg, #4f8cff, #7eeeff)",
              border: "none", borderRadius: 99, color: "#050810",
              fontWeight: 700, fontSize: 14, padding: "14px 36px", cursor: "pointer",
              fontFamily: "'Outfit', sans-serif", letterSpacing: 0.5,
              animation: "pulse-glow 3s ease-in-out infinite",
              transition: "transform 0.2s"
            }}
              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
              onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
            >
              View Portfolio
            </button>
            <a href="mailto:haringnanaprakash04@gmail.com" style={{
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 99, color: "#a8c8ff", fontWeight: 500, fontSize: 14,
              padding: "14px 36px", cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              textDecoration: "none", transition: "background 0.2s"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
            >
              Get In Touch
            </a>
          </div>

          {/* Floating cards */}
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 64, flexWrap: "wrap" }}>
            {[
              { icon: "🧠", label: "Psychology" },
              { icon: "📊", label: "HR Analytics" },
              { icon: "🤖", label: "AI in HR" },
              { icon: "🌐", label: "Org. Behavior" }
            ].map((c, i) => (
              <GlassCard key={c.label} style={{
                padding: "12px 20px", display: "flex", alignItems: "center", gap: 10,
                animation: `float ${4 + i * 0.8}s ease-in-out infinite`,
                animationDelay: `${i * 0.4}s`
              }}>
                <span style={{ fontSize: 20 }}>{c.icon}</span>
                <span style={{ fontSize: 12, color: "#8899bb", fontWeight: 500 }}>{c.label}</span>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{ padding: "120px 5vw", position: "relative" }}>
        <Orb style={{ width: 500, height: 500, background: "radial-gradient(#0a2a5e, transparent)", top: 0, right: -100 }} />
        <AnimSection>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionLabel>About Me</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
              <div>
                <h2 style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(36px,5vw,58px)", fontWeight: 700,
                  lineHeight: 1.1, letterSpacing: -1, marginBottom: 28,
                  background: "linear-gradient(135deg,#fff,#a8c8ff)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
                }}>
                  Where Psychology Meets<br />HR Innovation
                </h2>
                <p style={{ color: "#7888aa", lineHeight: 2, fontSize: 15, fontWeight: 300, marginBottom: 20 }}>
                  I'm a postgraduate student at the University of Madras specializing in HRD Psychology, deeply passionate about understanding human behavior in organizational contexts.
                </p>
                <p style={{ color: "#7888aa", lineHeight: 2, fontSize: 15, fontWeight: 300 }}>
                  My work sits at the intersection of recruitment strategy, employee wellness, AI integration in HR, and evidence-based organizational development. I believe the future of HR is deeply human — and data-driven.
                </p>
                <div style={{ display: "flex", gap: 16, marginTop: 32, flexWrap: "wrap" }}>
                  {["Recruitment", "Employee Behavior", "HR Analytics", "AI × HR", "Org. Psychology"].map(tag => (
                    <span key={tag} style={{
                      padding: "6px 14px", borderRadius: 99, fontSize: 11,
                      background: "rgba(79,140,255,0.1)", border: "1px solid rgba(79,140,255,0.25)",
                      color: "#7eaaff", fontWeight: 500, letterSpacing: 0.5
                    }}>{tag}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[
                  { icon: "🎯", title: "HR Strategy", desc: "Aligning people strategy with business goals" },
                  { icon: "🔬", title: "Research", desc: "Evidence-based approach to workplace challenges" },
                  { icon: "💡", title: "Innovation", desc: "Exploring AI tools that transform HR" },
                  { icon: "🤝", title: "People First", desc: "Centering human wellbeing in every decision" },
                ].map(c => (
                  <GlassCard key={c.title} style={{ padding: 24 }}>
                    <div style={{ fontSize: 28, marginBottom: 12 }}>{c.icon}</div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: "#ccd6f6", marginBottom: 6 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: "#7888aa", lineHeight: 1.6 }}>{c.desc}</div>
                  </GlassCard>
                ))}
              </div>
            </div>
          </div>
        </AnimSection>

        {/* Stats */}
        <AnimSection>
          <div style={{ maxWidth: 1100, margin: "80px auto 0" }}>
            <GlassCard style={{ padding: "48px 0" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
                <StatCounter end={2} label="Internships" />
                <StatCounter end={2} label="Research Projects" />
                <StatCounter end={3} label="Years of Study" />
                <StatCounter end={5} label="Core Skills" />
              </div>
            </GlassCard>
          </div>
        </AnimSection>
      </section>

      {/* EDUCATION */}
      <section id="education" style={{ padding: "120px 5vw", position: "relative" }}>
        <Orb style={{ width: 400, height: 400, background: "radial-gradient(#0e3a5e, transparent)", bottom: 0, left: -100 }} />
        <AnimSection>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <SectionLabel>Education</SectionLabel>
            <h2 style={headingStyle}>Academic Journey</h2>
            <div style={{ position: "relative", marginTop: 60 }}>
              <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 1, background: "linear-gradient(to bottom, #4f8cff, transparent)" }} />
              {[
                {
                  degree: "MSc HRD Psychology",
                  school: "University of Madras",
                  year: "2025 – 2027",
                  desc: "Specializing in Human Resource Development, organizational behavior, and applied psychology in workplace settings.",
                  tags: ["Current", "PG Program"],
                  icon: "🏛️"
                },
                {
                  degree: "BSc Psychology",
                  school: "St. Mary's College, Tuticorin",
                  year: "2022 – 2025",
                  desc: "Foundation in psychological theory, research methods, behavioral science, and human development.",
                  tags: ["Completed", "UG Program"],
                  icon: "🎓"
                }
              ].map((edu, i) => (
                <div key={edu.degree} style={{ display: "flex", gap: 40, marginBottom: 48, paddingLeft: 16 }}>
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: "50%",
                      background: "linear-gradient(135deg,#4f8cff,#7eeeff)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 20, boxShadow: "0 0 20px #4f8cff55"
                    }}>{edu.icon}</div>
                  </div>
                  <GlassCard style={{ flex: 1, padding: 32 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
                      <div>
                        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, fontWeight: 700, color: "#e8f0fe", letterSpacing: -0.5 }}>{edu.degree}</div>
                        <div style={{ color: "#7eaaff", fontSize: 14, marginTop: 2 }}>{edu.school}</div>
                      </div>
                      <div style={{ background: "rgba(79,140,255,0.1)", border: "1px solid rgba(79,140,255,0.2)", borderRadius: 99, padding: "4px 14px", fontSize: 12, color: "#7eaaff" }}>{edu.year}</div>
                    </div>
                    <p style={{ color: "#7888aa", fontSize: 14, lineHeight: 1.8 }}>{edu.desc}</p>
                    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                      {edu.tags.map(t => (
                        <span key={t} style={{ padding: "3px 10px", borderRadius: 99, fontSize: 10, background: "rgba(126,238,255,0.08)", border: "1px solid rgba(126,238,255,0.2)", color: "#7eeeff", letterSpacing: 0.5 }}>{t}</span>
                      ))}
                    </div>
                  </GlassCard>
                </div>
              ))}
            </div>
          </div>
        </AnimSection>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" style={{ padding: "120px 5vw" }}>
        <AnimSection>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionLabel>Internship Experience</SectionLabel>
            <h2 style={headingStyle}>Clinical Exposure</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 60 }}>
              {[
                {
                  org: "Thanvanthri Hospital",
                  location: "Tirunelveli",
                  role: "Clinical Psychology Intern",
                  date: "Jun 2024",
                  color: "#4f8cff",
                  icon: "🏥",
                  points: [
                    "Observed patient behavior and documented psychological responses",
                    "Supported clinical assessment processes and maintained observation records",
                    "Gained understanding of emotional and behavioral patterns in clinical settings"
                  ]
                },
                {
                  org: "American Hospital",
                  location: "Tuticorin",
                  role: "Clinical Psychology Intern",
                  date: "Sep 2024",
                  color: "#7eeeff",
                  icon: "🩺",
                  points: [
                    "Observed therapy sessions and complex case handling procedures",
                    "Gained insight into patient interaction and therapeutic communication",
                    "Studied behavioral analysis and response pattern methodologies"
                  ]
                }
              ].map(exp => (
                <GlassCard key={exp.org} style={{ padding: 36, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${exp.color}, transparent)` }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                    <div style={{ fontSize: 36 }}>{exp.icon}</div>
                    <div style={{ background: `rgba(79,140,255,0.1)`, border: `1px solid rgba(79,140,255,0.2)`, borderRadius: 99, padding: "4px 14px", fontSize: 12, color: "#7eaaff" }}>{exp.date}</div>
                  </div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: "#e8f0fe", marginBottom: 4 }}>{exp.org}</h3>
                  <div style={{ color: "#7888aa", fontSize: 13, marginBottom: 4 }}>{exp.location}</div>
                  <div style={{ color: exp.color, fontSize: 13, fontWeight: 600, marginBottom: 24, letterSpacing: 0.3 }}>{exp.role}</div>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                    {exp.points.map(p => (
                      <li key={p} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: exp.color, flexShrink: 0, marginTop: 6 }} />
                        <span style={{ color: "#8899bb", fontSize: 14, lineHeight: 1.6 }}>{p}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              ))}
            </div>
          </div>
        </AnimSection>
      </section>

      {/* RESEARCH */}
      <section id="research" style={{ padding: "120px 5vw", position: "relative" }}>
        <Orb style={{ width: 500, height: 500, background: "radial-gradient(#0a3a5e, transparent)", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }} />
        <AnimSection>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionLabel>Research & Projects</SectionLabel>
            <h2 style={headingStyle}>Investigative Work</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 60 }}>
              {[
                {
                  title: "AI in Teachers' Mental Health",
                  type: "Research Paper",
                  desc: "Investigated the role of artificial intelligence tools in identifying, supporting, and improving mental health outcomes for educators using survey methodology and statistical analysis.",
                  tags: ["AI", "Mental Health", "Education", "Survey Research"],
                  icon: "🤖",
                  grad: "linear-gradient(135deg, #4f8cff22, #7eeeff11)"
                },
                {
                  title: "Women Autonomy Among Married Women",
                  type: "UG Research Project",
                  desc: "Explored dimensions of personal, financial, and social autonomy among married women through primary data collection and qualitative-quantitative mixed analysis.",
                  tags: ["Gender", "Autonomy", "Mixed Methods", "Social Psychology"],
                  icon: "♀",
                  grad: "linear-gradient(135deg, #ff7eb322, #ffb74d11)"
                }
              ].map(r => (
                <GlassCard key={r.title} style={{ padding: 36, background: r.grad }}>
                  <div style={{ fontSize: 42, marginBottom: 20 }}>{r.icon}</div>
                  <div style={{ fontSize: 10, letterSpacing: 3, color: "#7eaaff", textTransform: "uppercase", marginBottom: 10 }}>{r.type}</div>
                  <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 700, color: "#e8f0fe", lineHeight: 1.2, marginBottom: 16 }}>{r.title}</h3>
                  <p style={{ color: "#7888aa", fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>{r.desc}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {r.tags.map(t => (
                      <span key={t} style={{ padding: "4px 12px", borderRadius: 99, fontSize: 11, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#8899bb" }}>{t}</span>
                    ))}
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </AnimSection>
      </section>

      {/* SKILLS */}
      <section id="skills" style={{ padding: "120px 5vw" }}>
        <AnimSection>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <SectionLabel>Skills</SectionLabel>
            <h2 style={headingStyle}>Core Competencies</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, marginTop: 60 }}>
              <GlassCard style={{ padding: 40 }}>
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#7eaaff", textTransform: "uppercase", marginBottom: 32 }}>Technical & Professional</div>
                {[
                  { label: "MS Excel (Formulas, Sorting, Filtering)", pct: 70 },
                  { label: "HR Recruitment Basics", pct: 65 },
                  { label: "Data Collection & Analysis", pct: 72 },
                  { label: "Organizational Behavior", pct: 80 },
                ].map(s => <SkillBar key={s.label} {...s} />)}
              </GlassCard>
              <GlassCard style={{ padding: 40 }}>
                <div style={{ fontSize: 12, letterSpacing: 3, color: "#7eaaff", textTransform: "uppercase", marginBottom: 32 }}>Soft & Interpersonal</div>
                {[
                  { label: "Communication & Interpersonal Skills", pct: 90 },
                  { label: "Critical Thinking", pct: 85 },
                  { label: "Teamwork & Collaboration", pct: 88 },
                  { label: "Adaptability", pct: 85 },
                ].map(s => <SkillBar key={s.label} {...s} />)}
              </GlassCard>
            </div>

            {/* Credentials */}
            <div style={{ marginTop: 48 }}>
              <div style={{ fontSize: 12, letterSpacing: 3, color: "#7eaaff", textTransform: "uppercase", marginBottom: 24, textAlign: "center" }}>Credentials & Activities</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
                {["Research Club Secretary", "Psychological Assessment", "Drawing Portraits & Art Business", "Listening to Music"].map(c => (
                  <GlassCard key={c} style={{ padding: "14px 24px", display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "linear-gradient(#4f8cff,#7eeeff)", flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: "#8899bb" }}>{c}</span>
                  </GlassCard>
                ))}
              </div>
            </div>
          </div>
        </AnimSection>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{ padding: "120px 5vw 80px" }}>
        <AnimSection>
          <div style={{ maxWidth: 700, margin: "0 auto", textAlign: "center" }}>
            <SectionLabel>Contact</SectionLabel>
            <h2 style={{ ...headingStyle, textAlign: "center", marginBottom: 16 }}>Let's Connect</h2>
            <p style={{ color: "#7888aa", fontSize: 15, lineHeight: 1.8, marginBottom: 48 }}>
              Open to HR internships, research collaborations, and conversations about people, psychology, and the future of work.
            </p>
            <GlassCard style={{ padding: 48 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {[
                  { icon: "📧", label: "Email", value: "haringnanaprakash04@gmail.com", href: "mailto:haringnanaprakash04@gmail.com" },
                  { icon: "📱", label: "Phone", value: "+91 9342847102", href: "tel:+919342847102" },
                  { icon: "💼", label: "LinkedIn", value: "linkedin.com/in/Amalaharinignanaprakash", href: "https://linkedin.com/in/Amalaharinignanaprakash" },
                  { icon: "📍", label: "Location", value: "Chennai, Tamil Nadu" },
                ].map(c => (
                  <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 24px", background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{c.icon}</span>
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <div style={{ fontSize: 10, color: "#4f8cff", letterSpacing: 2, textTransform: "uppercase", marginBottom: 2 }}>{c.label}</div>
                      {c.href
                        ? <a href={c.href} style={{ color: "#ccd6f6", fontSize: 14, textDecoration: "none" }}
                          onMouseEnter={e => e.target.style.color = "#7eaaff"}
                          onMouseLeave={e => e.target.style.color = "#ccd6f6"}
                        >{c.value}</a>
                        : <div style={{ color: "#ccd6f6", fontSize: 14 }}>{c.value}</div>
                      }
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 32, justifyContent: "center", flexWrap: "wrap" }}>
                <a href="mailto:haringnanaprakash04@gmail.com" style={{
                  background: "linear-gradient(135deg,#4f8cff,#7eeeff)",
                  border: "none", borderRadius: 99, color: "#050810",
                  fontWeight: 700, fontSize: 14, padding: "14px 32px",
                  fontFamily: "'Outfit', sans-serif", textDecoration: "none", cursor: "pointer"
                }}>Send Email</a>
                <a href="https://linkedin.com/in/Amalaharinignanaprakash" target="_blank" rel="noreferrer" style={{
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 99, color: "#a8c8ff", fontWeight: 500, fontSize: 14,
                  padding: "14px 32px", fontFamily: "'Outfit', sans-serif", textDecoration: "none"
                }}>View LinkedIn</a>
              </div>
            </GlassCard>
          </div>
        </AnimSection>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "32px 5vw", textAlign: "center" }}>
        <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
          <span style={{ background: "linear-gradient(135deg,#a8c8ff,#7eeeff)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Amala Harini G</span>
        </div>
        <div style={{ color: "#3d5a80", fontSize: 12 }}>HR & Organizational Psychology · Chennai · 2025</div>
      </footer>
    </div>
  );
}

const headingStyle = {
  fontFamily: "'Cormorant Garamond', serif",
  fontSize: "clamp(32px, 4.5vw, 52px)",
  fontWeight: 700,
  lineHeight: 1.1,
  letterSpacing: -1,
  marginTop: 12,
  background: "linear-gradient(135deg,#fff 40%,#a8c8ff 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent"
};

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 10, letterSpacing: 5, color: "#4f8cff", textTransform: "uppercase", fontFamily: "'Outfit', sans-serif", opacity: 0.8 }}>
      {children}
    </div>
  );
}
