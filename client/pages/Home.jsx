import React from "react";
import { ReactLenis, useLenis } from 'lenis/react'
import coverVideo from "../src/assets/covervideo.mp4";
import Navbar from "../src/components/Navbar";
import TextEffect from "../src/components/texteffect";
import ServicesSection from "../src/components/ServicesSection";
import HorizontalStory from "../src/components/HorizontalStory";
import Testimony from "../src/components/Testimony";
const Home = () => {
//   useEffect(() => {
//   const lenis = new Lenis({
//     duration: 1.2,
//     smooth: true,
//     easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
//   });

//   // Tell ScrollTrigger how to handle Lenis
//   ScrollTrigger.scrollerProxy(document.body, {
//     scrollTop(value) {
//       return arguments.length ? lenis.scrollTo(value) : lenis.scroll.instance.scroll;
//     },
//     getBoundingClientRect() {
//       return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
//     },
//   });

//   // Sync
//   lenis.on("scroll", ScrollTrigger.update);

//   // GSAP ticker
//   const tick = (time) => {
//     lenis.raf(time * 1000);
//   };
//   gsap.ticker.add(tick);
//   gsap.ticker.lagSmoothing(0);

//   // Refresh ScrollTrigger after setup
//   ScrollTrigger.refresh();

//   return () => {
//     gsap.ticker.remove(tick);
//     lenis.destroy();
//   };
// }, []);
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

      {/* Horizontal Story Section */}
      <HorizontalStory />
      {/* Services Section */}
      <ServicesSection />
      {/* Testimony Section */}      
      <Testimony />
    </>
  );
};

export default Home;
