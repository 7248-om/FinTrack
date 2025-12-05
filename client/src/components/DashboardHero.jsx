import React, { useLayoutEffect, useRef } from "react";
import bg from "../assets/background.png";
import "../styles/components/DashboardHero.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

function DashboardHero() {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const textRef = useRef(null);

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      // 1. Pin the entire container so it stays valid while content scrolls over
      // We don't use pinSpacing here because we want the next section to slide UP
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom top",
        pin: true,
        pinSpacing: false, 
      });

      // 2. Parallax effects inside the pinned container
      gsap.timeline({
        scrollTrigger: {
          trigger: document.body, // Linked to global scroll
          start: "top top",
          end: "100vh top",
          scrub: true,
        }
      })
      .to(imgRef.current, { scale: 0.8, opacity: 0.5 }, 0) // Fade out image slightly
      .to(textRef.current, { y: -200, opacity: 0 }, 0); // Move text up
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="dashboard-hero-wrapper">
      <div className="dashboard-bg"></div>
      <div className="hero-content">
        <img ref={imgRef} className="hero-image" src={bg} alt="background" />
        <div className="hero-text-container">
          <h1 ref={textRef}>Dash<span>board.</span></h1>
        </div>
      </div>
    </div>
  );
}

export default DashboardHero;