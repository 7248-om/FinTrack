import React from "react";
// import { ReactLenis, useLenis } from 'lenis/react'
// import coverVideo from "../src/assets/covervideo.mp4";
// import Navbar from "../src/components/Navbar";
// import TextEffect from "../src/components/texteffect";
// import ServicesSection from "../src/components/ServicesSection";
// import HorizontalStory from "../src/components/HorizontalStory";
// import Testimony from "../src/components/Testimony";
import Dashboard from "./Dashboard.jsx";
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
  // const lenis = useLenis((lenis) => {
  //   // called every scroll
  //   console.log(lenis)
  // })

  return (
    <>

      <Dashboard />
    </>
  );
};

export default Home;
