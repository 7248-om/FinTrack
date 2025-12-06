import React from "react";
import '../styles/components/home.css';
import { ReactLenis, useLenis } from 'lenis/react'
import coverVideo from "../assets/covervideo.mp4";
import TextEffect from "../components/texteffect";


const HomeHero = () => {
    const lenis = useLenis((lenis) => {
    // called every scroll
    console.log(lenis)
    })

  return (
    <>
      <ReactLenis root />
      {/* Hero Section */}
      <div className="hero-container">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src={coverVideo} type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>

        <div className="brand-name">quantora.</div>

        <div className="auth-buttons">
          <button className="auth-btn" onClick={() => window.location.href = '/login'}>
            <span>Login</span>
          </button>
          <button className="auth-btn">
            <span>Demo</span>
          </button>
        </div>

        <TextEffect>
          <div className="hero-text">
            One app <span className="subtitle">For all needs</span>
          </div>
        </TextEffect>
      </div>
    </>
  );
};

export default HomeHero;
