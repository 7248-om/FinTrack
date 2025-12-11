import React, { useLayoutEffect, useRef } from "react";
import bg from "../assets/background.png";
import "../styles/components/DashboardHero.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function DashboardHero() {
  const wrapper = useRef(null);
  const img = useRef(null);
  const text = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Create a timeline that is linked to the overall scroll of the page
      // preventing the "Pinning" gap issue.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.body, // Use body to track overall scroll
          start: "top top",
          end: "100vh", // Animate over the first screen height
          scrub: 1,
        },
      });

      tl.to(img.current, { 
        scale: 1.5, // Simple zoom effect
        transformOrigin: "center center", 
        ease: "none" 
      }, 0)
      .to(text.current, { 
        y: -150, 
        opacity: 0,
        ease: "power1.in" 
      }, 0);
    }, wrapper);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapper} className="hero-wrapper">
      <div className="img-container">
        <img ref={img} className="image" src={bg} alt="background" />
        <div ref={text} className="text-container">
          <h1>dash<span>board.</span></h1>
        </div>
      </div>
    </div>
  );
}

export default DashboardHero;