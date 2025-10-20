import React, { useLayoutEffect, useRef } from "react";
import bg from "../assets/background.png";
import "../styles/components/DashboardHero.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

function DashboardHero() {
  const bg1 = useRef(null);
  const img_container = useRef(null);
  const img = useRef(null);
  const text1 = useRef(null);

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: bg1.current,
        pin: bg1.current,
        pinSpacing: false,
        start: "top top",
        end: "bottom bottom",
      });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: img_container.current,
            pin: img_container.current,
            scrub: 1,
            start: "top top",
            // end: "+=2000",
          },
        })
        .to(img.current, { transform:"translateZ(2200px)" }, 0)
        .to(text1.current, { y: -800 }, 0.05,"<");
    });

    return () => ctx.revert();
  }, []);

  return (
    <div>
      <div ref={bg1} className="dashboard"></div>
      <div ref={img_container} className="img-container">
        <img ref={img} className="image" src={bg} alt="background" />
        <div className="text-container">
          <h1 ref={text1}>Dash<span>board.</span></h1>
        </div>
      </div>
    </div>
  );
}

export default DashboardHero;
