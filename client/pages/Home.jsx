import React, { useEffect, useRef } from "react";
import { ReactLenis } from 'lenis/react'
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Navbar from "../src/components/Navbar";
import HomeHero from "../src/components/HomeHero";
import ServicesSection from "../src/components/ServicesSection";
import HorizontalStory from "../src/components/HorizontalStory";
import Testimony from "../src/components/Testimony";

const Home = () => {
  const lenisRef = useRef();
  
  useEffect(() => {
    // 1. Update ScrollTrigger when Lenis scrolls
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }

    // 2. Add Lenis update to GSAP ticker
    gsap.ticker.add(update);

    // 3. Disable GSAP's native lag smoothing to prevent stutter with Lenis
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <ReactLenis root ref={lenisRef} autoRaf={false}>
      <HomeHero />
      <HorizontalStory />
      <ServicesSection />
      <Testimony />
      <Navbar />
    </ReactLenis>
  );
};

export default Home;