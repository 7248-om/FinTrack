import React from 'react'
import coverVideo from '../src/assets/covervideo.mp4'
import Navbar from '../src/components/Navbar'
import TextEffect from '../src/components/texteffect'
const Home = () => {
  return (
    <div className="hero-container">
      {/* Video Background */}
      <video 
        className="hero-video"
        autoPlay 
        muted 
        loop 
        playsInline
      >
        <source src={coverVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Overlay for better text readability */}
      <div className="hero-overlay"></div>
      
      {/* Brand Name Top Center */}
      <div className="brand-name">
        quantora.
      </div>
      
      {/* Top Right Login/Signup Buttons */}
      <div className="auth-buttons">
        <button className="auth-btn">
          <span>Login</span>
        </button>
        <button className="auth-btn">
          <span>Sign Up</span>
        </button>
      </div>
      
      {/* Hero Line Bottom Right */}
      <TextEffect>
      <div className="hero-text">
        One app
        <span className="subtitle">for all needs</span>
      </div>
      </TextEffect>
      
      {/* Bottom Navbar */}
      <Navbar />
    </div>
  )
}

export default Home
