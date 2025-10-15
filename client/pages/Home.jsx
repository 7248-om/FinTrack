import React, { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import coverVideo from "../src/assets/covervideo.mp4";
import Navbar from "../src/components/Navbar";
import TextEffect from "../src/components/texteffect";
import ServicesSection from "../src/components/ServicesSection";

const Home = () => {
  useEffect(() => {
    // Initialize Lenis
    const lenis = new Lenis({
      duration: 1.2,   // smooth scroll duration
      smooth: true,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    // Sync ScrollTrigger with Lenis
    lenis.on("scroll", ScrollTrigger.update);

    // Use gsap ticker to run Lenis RAF
    const tick = (time) => {
      lenis.raf(time * 1000); // gsap's time is in seconds
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Cleanup on unmount
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      {/* Hero Section */}
      <div className="hero-container">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src={coverVideo} type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>

        <div className="brand-name">quantora.</div>

        <div className="auth-buttons">
          <button className="auth-btn">
            <span>Login</span>
          </button>
          <button className="auth-btn">
            <span>Sign Up</span>
          </button>
        </div>

        <TextEffect>
          <div className="hero-text">
            One app <span className="subtitle">for all needs</span>
          </div>
        </TextEffect>

        <Navbar />
      </div>

      {/* Services Section */}
      <ServicesSection />
    </>
  );
};

export default Home;
