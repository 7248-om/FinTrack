import React from "react";
import { ReactLenis, useLenis } from 'lenis/react'
import Navbar from "../src/components/Navbar";
import HomeHero from "../src/components/HomeHero";
import ServicesSection from "../src/components/ServicesSection";
import HorizontalStory from "../src/components/HorizontalStory";
import Testimony from "../src/components/Testimony";

const Home = () => {
  const lenis = useLenis((lenis) => {
    // called every scroll
    console.log(lenis)
  })
  return (
    <>
      <ReactLenis root />
      <HomeHero />
      {/* Horizontal Story Section */}
      <HorizontalStory />
      {/* Services Section */}
      <ServicesSection />
      {/* Testimony Section */}      
      <Testimony />
      <Navbar />
    </>
  );
};

export default Home;
