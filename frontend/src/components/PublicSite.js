import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { TubeLightNavBar } from './TubeLightNavBar';
import { Home, Camera, User, Mail } from 'lucide-react';
import { Component as ImageAutoSlider } from './ui/image-auto-slider';
import LightRays from './ui/LightRays';

const PublicSite = () => {
  const [images, setImages] = useState([]);
  const [visitorCount, setVisitorCount] = useState(0);
  const [activeSection, setActiveSection] = useState('');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const [feedback, setFeedback] = useState({ email: '', message: '' });
  const [feedbackStatus, setFeedbackStatus] = useState('');
  
  // Hero stats (edit counts as needed)
  const stats = [
    { key: 'prewedding', label: 'Pre-wedding', count: 24 },
    { key: 'wedding', label: 'Wedding', count: 86 },
    { key: 'naming', label: 'Naming', count: 32 },
    { key: 'other', label: 'Other', count: 18 }
  ];
  
  const lastScrollY = useRef(0);
  const galleryRef = useRef(null);
  const aboutRef = useRef(null);
  const sectionsRef = useRef([]);
  const hasIncrementedRef = useRef(false);

  // Fetch images on component mount and handle views count safely (avoid double-increment in StrictMode)
  useEffect(() => {
    fetchImages();
    (async () => {
      try {
        if (!hasIncrementedRef.current) {
          await axios.post('/api/views/increment');
          hasIncrementedRef.current = true;
        }
        const { data } = await axios.get('/api/views');
        setVisitorCount(data.count || 0);
      } catch (e) {
        console.error('Views error:', e);
      }
    })();
  }, []);

  // Handle scroll for header hide/show
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setHeaderVisible(false);
      } else {
        setHeaderVisible(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Intersection Observer for animations and active section tracking
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            
            // Update active section for navigation
            const sectionId = entry.target.id;
            if (sectionId) {
              setActiveSection(sectionId);
            }
          }
        });
      },
      {
        threshold: 0.3,
        rootMargin: '-50px 0px -50px 0px'
      }
    );

    // Observe sections
    sectionsRef.current.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [images]);

  // Gallery cascade animation
  useEffect(() => {
    if (images.length > 0) {
      const galleryObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const galleryItems = entry.target.querySelectorAll('.gallery-item');
              galleryItems.forEach((item, index) => {
                setTimeout(() => {
                  item.classList.add('visible');
                }, index * 100);
              });
            }
          });
        },
        { threshold: 0.2 }
      );

      if (galleryRef.current) {
        galleryObserver.observe(galleryRef.current);
      }

      return () => galleryObserver.disconnect();
    }
  }, [images]);

  const fetchImages = async () => {
    try {
      const response = await axios.get('/api/images');
      setImages(response.data);
    } catch (error) {
      console.error('Error fetching images:', error);
    }
  };


  const incrementVisitorCount = async () => {
    try {
      const response = await axios.post('/api/views/increment');
      setVisitorCount(response.data.count);
    } catch (error) {
      console.error('Error incrementing visitor count:', error);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/feedback', feedback);
      setFeedbackStatus('success');
      setFeedback({ email: '', message: '' });
      setTimeout(() => setFeedbackStatus(''), 3000);
    } catch (error) {
      setFeedbackStatus('error');
      setTimeout(() => setFeedbackStatus(''), 3000);
    }
  };


  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setShowMobileMenu(false);
  };

  return (
    <div>
      {/* Light Rays Background */}
      <div className="light-rays-bg">
        <LightRays
          raysOrigin="top-center"
          raysColor="#00ffff"
          raysSpeed={1.5}
          lightSpread={0.8}
          rayLength={1.2}
          followMouse={true}
          mouseInfluence={0.1}
          noiseAmount={0.1}
          distortion={0.05}
        />
      </div>

      {/* Header */}
      <header className={`header ${headerVisible ? '' : 'hidden'}`}>
        <a href="#" className="logo" onClick={() => scrollToSection('hero')}>
          Sudeep Photo Studio
        </a>
        
        <TubeLightNavBar 
          items={[
            { name: 'Home', url: '#hero', icon: Home },
            { name: 'Gallery', url: '#gallery', icon: Camera },
            { name: 'About', url: '#about', icon: User },
            { name: 'Contact', url: '#contact', icon: Mail }
          ]}
          activeTab={activeSection === 'hero' ? 'Home' : activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
          onItemClick={(item) => scrollToSection(item.url.replace('#', ''))}
          className="tubelight-nav"
        />

        <div className="hamburger" onClick={() => setShowMobileMenu(true)}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </header>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="mobile-nav">
          <button className="close-btn" onClick={() => setShowMobileMenu(false)}>
            ×
          </button>
          <a href="#gallery" onClick={() => scrollToSection('gallery')}>Gallery</a>
          <a href="#about" onClick={() => scrollToSection('about')}>About</a>
          <a href="#contact" onClick={() => scrollToSection('contact')}>Contact</a>
        </div>
      )}

      {/* Hero Section */}
      <section id="hero" className="hero" ref={el => sectionsRef.current[0] = el}>
        <h1>Sudeep Photo Studio</h1>
        <p>Capturing Life's Beautiful Moments</p>
        <p className="hero-subtext">
          Welcome to Sudeep Photo Studio, where we specialize in capturing your most cherished celebrations.
          From the magic of weddings and pre-wedding shoots to the joy of naming ceremonies, we are here for all your
          professional photography needs.
        </p>
        <a href="#contact" className="cta-button" onClick={() => scrollToSection('contact')}>
          Book a Session
        </a>

        <div className="stats-row">
          {stats.map((s) => (
            <div key={s.key} className="stat-box">
              <div className="stat-label">{s.label}</div>
              <div className="stat-count">{s.count.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery Section */}
      <section 
        id="gallery" 
        className="section" 
        ref={el => { sectionsRef.current[1] = el; galleryRef.current = el; }}
      >
        <h2>Our Gallery</h2>
        <div className="image-slider-wrap">
          <ImageAutoSlider
            images={images.map(img => `http://localhost:5000${img.filePath}`)}
            height={380}
            duration={60}
            gap={16}
          />
          {images.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ fontSize: '1.2rem', color: '#ddd' }}>
                No images uploaded yet. Please check back later!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section 
        id="about" 
        className="section" 
        ref={el => { sectionsRef.current[2] = el; aboutRef.current = el; }}
      >
        <h2>About Sudeep</h2>
        <div className="about-content">
          <div className="about-photo">
            <img 
              src="/assets/sudeep-logo.jpg" 
              alt="Sudeep Photography Logo" 
            />
          </div>
          <div className="about-text">
            <h3>Hi, I'm Sudeep — the eye behind the lens at Sudeep Photography.</h3>
            <p>
              I believe that great photography is about more than just a picture—it's about capturing a feeling.
              My passion is finding the authentic, candid moments that tell your unique story.
            </p>
            <p>
              I'm here for all of life's biggest milestones. I love the energy of a wedding day,
              the intimate connection of a pre-wedding shoot, and the tender moments of a naming ceremony.
            </p>
            <p>
              Beyond these celebrations, I run a full-service studio for all kinds of professional shoots,
              including family portraits, headshots, and events. My goal is to make you feel comfortable, have fun,
              and deliver images that truly represent you.
            </p>
          </div>
        </div>
      </section>


      {/* Visitor Count */}
      <div className="visitor-count">
        <h3>You are visitor number</h3>
        <div className="count-number">{visitorCount.toLocaleString()}</div>
      </div>

      {/* Footer/Contact Section */}
      <footer id="contact" className="footer" ref={el => sectionsRef.current[3] = el}>
        <div className="footer-content">
          <div className="contact-info">
            <h3>Get In Touch</h3>
            <div className="contact-item">
              <div className="icon">📧</div>
              <span>sudeep@photostudio.com</span>
            </div>
            <div className="contact-item">
              <div className="icon">📱</div>
              <span>+91 98765 43210</span>
            </div>
            <div className="contact-item">
              <div className="icon">📍</div>
              <span>123 Photography Street, City, State 12345</span>
            </div>
            <div className="contact-item">
              <div className="icon">📷</div>
              <span>@sudeep_photo_studio</span>
            </div>
            <div className="contact-item">
              <div className="icon">🎥</div>
              <span>Sudeep Photo Studio</span>
            </div>
          </div>

          <div className="feedback-form">
            <h3>Send Feedback</h3>
            {feedbackStatus === 'success' && (
              <div className="success-message">
                Thank you for your feedback! We'll get back to you soon.
              </div>
            )}
            {feedbackStatus === 'error' && (
              <div className="error-message">
                There was an error sending your feedback. Please try again.
              </div>
            )}
            <form onSubmit={handleFeedbackSubmit}>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={feedback.email}
                  onChange={(e) => setFeedback({...feedback, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  value={feedback.message}
                  onChange={(e) => setFeedback({...feedback, message: e.target.value})}
                  required
                ></textarea>
              </div>
              <button type="submit" className="submit-btn">
                Send Feedback
              </button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicSite;
