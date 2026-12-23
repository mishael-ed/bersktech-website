import './App.css'
import {
  Globe, CheckCircle2, TrendingUp, Code2, Bot, Clock, Cpu, Cloud, Layers,
  Star, ArrowUpRight, ChevronRight, Mail, Zap, BarChart3, Users,
  UserX, Repeat, Unplug, Puzzle, Workflow, Target, Plug,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import Testimonials from './Testimonials.jsx'
import AboutTeaser from './AboutTeaser.jsx'
import Products from './Products.jsx'

const services = [
  {
    icon: <Workflow size={26} />,
    title: 'Automation',
    desc: 'Remove repetitive work with workflows and AI so your team focuses on what matters.',
  },
  {
    icon: <Code2 size={26} />,
    title: 'Custom Software',
    desc: 'Tools built around how your business actually runs, from internal systems to client portals.',
  },
  {
    icon: <Target size={26} />,
    title: 'Lead Generation Systems',
    desc: 'Capture, follow up and convert more leads automatically.',
  },
  {
    icon: <Globe size={26} />,
    title: 'Websites and Web Apps',
    desc: 'Fast, clear sites and apps that support your business.',
  },
]

const problems = [
  {
    icon: <Repeat size={26} />,
    title: 'Your team repeats the same manual work every day',
    desc: 'Copying data, sending the same messages, building the same report. Those are hours your people could spend growing the business.',
  },
  {
    icon: <UserX size={26} />,
    title: 'Leads slip through because nothing follows up',
    desc: 'Someone asks about your service, then everyone gets busy. With no system to follow up, that sale goes cold.',
  },
  {
    icon: <Unplug size={26} />,
    title: "Your tools don't talk to each other",
    desc: 'Your CRM, inbox and spreadsheets each hold part of the story, so your team retypes information and hunts for answers.',
  },
  {
    icon: <Puzzle size={26} />,
    title: 'Off the shelf software never quite fits',
    desc: 'You bend your process around the tool, carry features you never use and still need workarounds.',
  },
]

const differentiators = [
  'AI-powered speed with human expertise guiding every step',
  'We plan, design and build, so you never have to hunt for a developer',
  'Your workflow is mapped out clearly before a line of code is written',
  'Launch on time and under budget, with no wasted features',
  'One team for your automation, custom software and websites',
  "Transparent process: you always know what's happening",
]

const steps = [
  {
    step: '01', title: 'Discovery & Vision',
    desc: 'We dig into your idea and goals until we truly see your vision, and test whether it can succeed before you commit your budget.',
    items: null,
  },
  {
    step: '02', title: 'Plan & Design',
    desc: 'We map out a clear plan and scope:',
    items: ['Feature prioritization, no useless features', 'UI/UX and architecture', 'Clear timeline and fixed pricing'],
  },
  {
    step: '03', title: 'Build & Launch',
    desc: 'AI-accelerated, human-led development:',
    items: ['Development & integrations', 'Testing and deployment', 'Training and handover', 'Ongoing support & iteration'],
  },
]

const industries = [
  'Individuals & Creators', 'Founders & Startups', 'Small Businesses', 'Agencies',
  'Real Estate', 'Healthcare', 'E-commerce', 'Finance', 'Education', 'Enterprise Teams',
]

const stack = ['AI & Automation', 'Web & Mobile', 'Cloud & DevOps', 'Data & Analytics']

const results = [
  { icon: <Clock size={22} />,      text: 'Hours saved through automation' },
  { icon: <TrendingUp size={22} />, text: 'Faster growth with scalable systems' },
  { icon: <BarChart3 size={22} />,  text: 'Clearer data and better decisions' },
  { icon: <Star size={22} />,       text: 'A stronger, more professional brand' },
]

export default function Home() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="hero">
        <div
          className="hero-bg"
          style={{ backgroundImage: 'url(/hero.webp)' }}
          aria-hidden="true"
        />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-label">
            Bersk Technologies
            <span className="hero-label-divider" />
            Tech Solutions for Everyone
          </div>
          <h1 className="hero-headline">
            Automation and custom software that{' '}
            <span className="gradient-text">make your business run better.</span>
          </h1>
          <p className="hero-sub">
            We build the systems that save you time and money, bring in more leads, and fit the way
            your business actually works.
          </p>
          <div className="hero-ctas">
            <NavLink to="/contact" className="btn btn-primary btn-lg">Book a Strategy Call</NavLink>
            <a href="#how" className="btn btn-ghost btn-lg">See How It Works <ChevronRight size={15} /></a>
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ── */}
      <div className="trust-bar">
        <div className="trust-track">
          {[...Array(8)].flatMap((_, rep) => [
            { icon: <Workflow size={14} />, text: 'Automation' },
            { icon: <Code2 size={14} />, text: 'Custom Software' },
            { icon: <Bot size={14} />, text: 'AI Assistants' },
            { icon: <Target size={14} />, text: 'Lead Generation Systems' },
            { icon: <Globe size={14} />, text: 'Websites and Web Apps' },
            { icon: <Plug size={14} />, text: 'Integrations' },
            { icon: <Zap size={14} />, text: 'Fast Delivery' },
          ].map((item, i) => (
            <span key={`${rep}-${i}`} className="trust-item" aria-hidden={rep > 0}>
              <span className="trust-icon">{item.icon}</span>
              {item.text}
            </span>
          )))}
        </div>
      </div>

      {/* ── THE PROBLEM ── */}
      <section className="section section-solid problem-section">
        <div className="container">
          <div className="problem-top">
            <div className="problem-copy">
              <div className="section-eyebrow">Sound Familiar?</div>
              <h2 className="section-title">
                Is your business losing time and money{' '}
                <span className="gradient-text">to the way it works?</span>
              </h2>
              <p className="section-body">
                You're not alone. Busywork, missed follow ups and disconnected tools quietly slow good
                businesses down.
              </p>
            </div>
            <div className="showcase-frame problem-media">
              <img
                src="/billboard-1400.webp"
                srcSet="/billboard-800.webp 800w, /billboard-1400.webp 1400w"
                sizes="(max-width: 900px) 92vw, 520px"
                width="1400" height="1045"
                alt="A Bersk billboard reading: Tech solutions tailored for you."
                loading="lazy" decoding="async"
              />
            </div>
          </div>
          <div className="services-grid problem-grid">
            {problems.map((p) => (
              <div key={p.title} className="glass-card service-card">
                <div className="service-icon">{p.icon}</div>
                <h3 className="service-title">{p.title}</h3>
                <p className="service-desc">{p.desc}</p>
              </div>
            ))}
          </div>
          <p className="problem-note">
            The result? Lost hours, lost leads and money left on the table.
            It doesn't have to stay that way.
          </p>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <Testimonials />

      {/* ── ABOUT (snippet, full page at /about) ── */}
      <AboutTeaser />

      {/* ── WHAT WE DO ── */}
      <section className="section section-open" id="services">
        <div className="container">
          <div className="section-eyebrow">What We Do</div>
          <h2 className="section-title">
            Automation and custom software{' '}
            <span className="gradient-text">built around your business.</span>
          </h2>
          <p className="section-body">
            We build automations and custom software that help your business run better, save money,
            make more money and get more leads.
          </p>
          <div className="services-grid problem-grid">
            {services.map((s) => (
              <div key={s.title} className="glass-card service-card">
                <div className="service-icon">{s.icon}</div>
                <h3 className="service-title">{s.title}</h3>
                <p className="service-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRODUCTS (content in products.js) ── */}
      <Products />

      {/* ── WHY BERSK ── */}
      <section className="section section-solid why-section">
        <div className="container">
          <div className="why-top">
            <div className="why-copy">
              <div className="section-eyebrow">Why Bersk</div>
              <h2 className="section-title">
                Most developers just write code.{' '}
                <span className="gradient-text">We give you a proven system.</span>
              </h2>
              <p className="section-body">
                Our AI-powered, human-led process takes your automation or custom software from plan to launch, so you validate before you overspend and build the right thing, the right way, the first time.
              </p>
            </div>
            <figure className="why-visual">
              <img
                src="/office-1600.webp"
                srcSet="/office-1040.webp 1040w, /office-1600.webp 1600w"
                sizes="(max-width: 900px) 92vw, 520px"
                width="1600" height="1000"
                alt="The Bersk logo on the glass wall of a modern meeting room"
                loading="lazy" decoding="async"
              />
            </figure>
          </div>
          <ul className="check-list">
            {differentiators.map((d) => (
              <li key={d} className="check-item">
                <CheckCircle2 size={16} className="check-icon" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="section section-open" id="how">
        <div className="container">
          <div className="section-eyebrow">Our Process</div>
          <h2 className="section-title">
            Our AI-Powered, <span className="gradient-text">Human-Led</span> Process
          </h2>
          <p className="section-body">
            AI makes us faster. Experienced people make the decisions. The result is software built the right way, the first time.
          </p>
          <div className="steps-grid">
            {steps.map((s) => (
              <div key={s.step} className="glass-card step-card">
                <div className="step-num">{s.step}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
                {s.items && (
                  <ul className="step-list">
                    {s.items.map((item) => (
                      <li key={item}><ChevronRight size={13} className="step-li-icon" />{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO WE SERVE ── */}
      <section className="section section-solid who-section">
        <div className="container">
          <div className="who-grid">
            <div className="who-left">
              <div className="section-eyebrow">Who We Serve</div>
              <h2 className="section-title">Built for businesses and individuals with big ideas</h2>
              <p className="section-body">
                Whether you're a company upgrading operations or an individual with an idea, we can build it.
              </p>
              <NavLink to="/contact" className="btn btn-primary btn-lg">Book a Demo</NavLink>
            </div>
            <div className="who-right">
              <div className="industries-grid">
                {industries.map((ind) => (
                  <div key={ind} className="glass-card industry-chip">
                    <Users size={14} className="ind-icon" />
                    {ind}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CAPABILITIES ── */}
      <section className="section section-open local-section">
        <div className="container">
          <div className="section-eyebrow">Capabilities</div>
          <h2 className="section-title">Our tech toolkit spans:</h2>
          <div className="cities-grid">
            {stack.map((c, i) => {
              const Icon = [Cpu, Layers, Cloud, BarChart3][i]
              return (
                <div key={c} className="glass-card city-card">
                  <Icon size={18} className="city-icon" />
                  <span className="city-name">{c}</span>
                </div>
              )
            })}
          </div>
          <p className="local-cta-note">
            If it runs on technology, we can design it, build it and automate it.
          </p>
        </div>
      </section>

      {/* ── RESULTS ── */}
      <section className="section section-solid results-section">
        <div className="container">
          <div className="section-eyebrow">Results</div>
          <h2 className="section-title">What our systems aim for</h2>
          <div className="results-grid">
            {results.map((r) => (
              <div key={r.text} className="glass-card result-card">
                <div className="result-icon">{r.icon}</div>
                <p className="result-text">{r.text}</p>
                <ArrowUpRight size={18} className="result-arrow" />
              </div>
            ))}
          </div>
          <p className="results-note">Project case studies added as they become available.</p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section" id="audit">
        <div className="cta-glow" aria-hidden="true" />
        <div className="container cta-inner">
          <div className="section-eyebrow">Let's Build</div>
          <h2 className="cta-title">
            Got an idea you want<br />to bring to life?
          </h2>
          <p className="cta-sub">
            See our AI-powered, human-led process and let us help you launch on time and under budget, the right way, the first time.
          </p>
          <NavLink to="/contact" className="btn btn-primary btn-xl">
            <Mail size={18} /> Book a Strategy Call
          </NavLink>
        </div>
      </section>
    </>
  )
}
