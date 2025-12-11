import React, { useLayoutEffect, useRef } from "react";
import bg from "../assets/background.png"; // Ensure this path matches your project structure
import "../styles/components/TransactionsHero.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function TransactionsHero() {
  const wrapper = useRef(null);
  const img = useRef(null);
  const text = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Timeline linked to scroll, identical to DashboardHero
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "100vh",
          scrub: 1,
        },
      });

      tl.to(img.current, { 
        scale: 1.5, 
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
    <div ref={wrapper} className="trans-hero-wrapper">
      <div className="img-container">
        <img ref={img} className="image" src={bg} alt="background" />
        <div ref={text} className="text-container">
          {/* Split text for the solid/outline effect */}
          <h1>trans<span>actions.</span></h1>
        </div>
      </div>
    </div>
  );
}

export default TransactionsHero;