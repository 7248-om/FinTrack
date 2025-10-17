import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/components/Testimony.css";

gsap.registerPlugin(ScrollTrigger);

const Testimony = () => {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const stickySection = sectionRef.current;
    const stickyHeader = headerRef.current;
    const cards = cardsRef.current;

    const transforms = [
      [
        [10, 50, -10, 10],
        [20, -10, -45, 20],
      ],
      [
        [0, 47.5, -10, 15],
        [-25, 15, -45, 30],
      ],
      [
        [0, 52.5, -10, 5],
        [15, -5, -40, 60],
      ],
      [
        [0, 50, 30, -80],
        [20, -10, 60, 5],
      ],
      [
        [0, 55, -15, 30],
        [25, -15, 60, 95],
      ],
    ];

    const stickyHeight = stickySection.offsetHeight;

    ScrollTrigger.create({
  trigger: stickySection,
  start: "top top",
  end: "+=2000", // control how long the animation lasts
  pin: true,
  pinSpacing: false, // keep false to avoid duplication
  scrub: true,
  anticipatePin: 1, // makes the pinning smoother
  onUpdate: (self) => {
    const progress = self.progress;
    const maxTranslate = stickyHeader.offsetWidth - window.innerWidth;
    const translateX = -progress * maxTranslate;

    gsap.set(stickyHeader, { x: translateX });

    cards.forEach((card, index) => {
      const delay = index * 0.1125;
      const cardProgress = Math.max(0, Math.min((progress - delay) * 2, 1));

      if (cardProgress > 0) {
        const cardStartX = 25;
        const cardEndX = -650;
        const yPos = transforms[index][0];
        const rotations = transforms[index][1];

        const cardX = gsap.utils.interpolate(cardStartX, cardEndX, cardProgress);
        const yProgress = cardProgress * 3;
        const yIndex = Math.min(Math.floor(yProgress), yPos.length - 2);
        const yInterpolation = yProgress - yIndex;

        const cardY = gsap.utils.interpolate(
          yPos[yIndex],
          yPos[yIndex + 1],
          yInterpolation
        );
        const cardRotation = gsap.utils.interpolate(
          rotations[yIndex],
          rotations[yIndex + 1],
          yInterpolation
        );

        gsap.set(card, {
          xPercent: cardX,
          yPercent: cardY,
          rotation: cardRotation,
          opacity: 1,
        });
      } else {
        gsap.set(card, { opacity: 0 });
      }
    });
  },
});


    return () => ScrollTrigger.killAll();
  }, []);

  return (
    <div>
    <section className="intro"></section>
    <section className="sticky" ref={sectionRef}>
      <div className="sticky-header" ref={headerRef}>
        <h1>quantora does it again.</h1>
      </div>

      {[1, 2, 3, 4, 5].map((_, index) => (
        <div
          key={index}
          className="card"
          ref={(el) => (cardsRef.current[index] = el)}
        >
          <div className="card-img">
            <img src="" alt={`Card ${index + 1}`} />
          </div>

          <div className="card-content">
            <div className="card-title">Card Title</div>
            <div className="card-description">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Provident
              sapiente soluta quaerat, fuga suscipit harum distinctio maiores
              architecto incidunt quo.
            </div>
          </div>
        </div>
      ))}
    </section>
    <section className="outro"></section>
    </div>
  );
};

export default Testimony;
