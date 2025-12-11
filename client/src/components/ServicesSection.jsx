import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/components/ServicesSection.css";
import TextEffect from "./texteffect";
gsap.registerPlugin(ScrollTrigger);

const ServicesSection = () => {
  const services = [
    {
      title: "Expense & Income Tracking",
      description:
        "Easily add, edit, and categorize your income and expenses to stay on top of your finances.",
      image: "https://via.placeholder.com/150",
    },
    {
      title: "Analytics Dashboard",
      description:
        "Get insightful charts and reports to understand your spending and improve your financial health.",
      image: "https://via.placeholder.com/150",
    },
    {
      title: "AI-Powered Insights",
      description:
        "Automatically categorize expenses, predict monthly spending, and detect anomalies using AI.",
      image: "https://via.placeholder.com/150",
    },
    {
      title: "Recurring Transactions",
      description:
        "Track your recurring bills, EMIs, and subscriptions with ease — never miss a payment again.",
      image: "https://via.placeholder.com/150",
    },
  ];

  useEffect(() => {
    const serviceElements = gsap.utils.toArray(".service");

    serviceElements.forEach((service) => {
      const imgContainer = service.querySelector("img");

      ScrollTrigger.create({
        trigger: service,
        start: "top bottom",
        end: "top top",
        scrub: true,
        onUpdate: (self) => {
          const progress = self.progress;

          // Animate image width
          const newWidth = 30 + 70 * progress; // from 30% → 100%
          gsap.to(imgContainer, {
            width: `${newWidth}%`,
            duration: 0.1,
            ease: "none",
          });

          // Animate service height
          const newHeight = 150 + 300 * progress; // from 150px → 450px
          gsap.to(service, {
            height: `${newHeight}px`,
            duration: 0.1,
            ease: "none",
          });
        },
      });
    });
  }, []);

  return (
    <div className="services">
      {services.map((service, index) => (
        <div className="service" key={index}>
            {/* <TextEffect> */}
          <div className="service-description">
            <TextEffect>
            <h2 className="service-title">{service.title}</h2>
            </TextEffect>
            <TextEffect>
            <p className="service-text">{service.description}</p>
            </TextEffect>
          </div>
            {/* </TextEffect> */}

          <div className="service-img">
            <img src={service.image} alt={service.title} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ServicesSection;
