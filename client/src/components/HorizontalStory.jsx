import React, { useRef, useEffect } from "react";
import "../styles/components/HorizontalStory.css";

export default function HorizontalScroll() {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;

    const setSectionHeight = () => {
      const scrollLength = inner.scrollWidth - window.innerWidth;
      section.style.height = `${window.innerHeight + scrollLength}px`;
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const sectionTop = section.offsetTop;
      const scrollLength = inner.scrollWidth - window.innerWidth;

      // when in horizontal scroll range
      if (scrollY >= sectionTop && scrollY <= sectionTop + scrollLength) {
        section.classList.add("is-fixed");
        section.classList.remove("is-bottom");
        const progress = scrollY - sectionTop;
        inner.style.transform = `translateX(-${progress}px)`;
      }
      // before the horizontal section
      else if (scrollY < sectionTop) {
        section.classList.remove("is-fixed", "is-bottom");
        inner.style.transform = "translateX(0)";
      }
      // after finishing the horizontal scroll
      else {
        section.classList.remove("is-fixed");
        section.classList.add("is-bottom");
        inner.style.transform = `translateX(-${scrollLength}px)`;
      }
    };

    requestAnimationFrame(setSectionHeight);
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", () => requestAnimationFrame(setSectionHeight));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", setSectionHeight);
    };
  }, []);

  return (
    <section className="horizontal-section" ref={sectionRef}>
      <div className="horizontal-inner" ref={innerRef}>
        <div className="panel panel-1"><h1>Section 1</h1></div>
        <div className="panel panel-2"><h1>Section 2</h1></div>
        <div className="panel panel-3"><h1>Section 3</h1></div>
        <div className="panel panel-4"><h1>Section 4</h1></div>
      </div>
    </section>
  );
}
