import React from "react";
import { Link } from "react-router-dom";

import {
  Gem,
  Heart,
  ShieldCheck,
  Sparkles,
  Award,
  ArrowRight,
  Star,
  HandHeart,
} from "lucide-react";

// Change this to your actual establishment year
const ESTABLISHED_YEAR = 2024;

export default function About() {
  const currentYear = new Date().getFullYear();
  const years = Math.max(0, currentYear - ESTABLISHED_YEAR);

  const values = [
    {
      icon: Gem,
      title: "Elegant Designs",
      description:
        "Discover beautiful jewellery collections that celebrate elegance, individuality and personal style.",
    },
    {
      icon: ShieldCheck,
      title: "Quality & Trust",
      description:
        "We focus on quality, transparency and building a reliable shopping experience.",
    },
    {
      icon: Heart,
      title: "Customer First",
      description:
        "Our customers are at the heart of everything we do. Your satisfaction is our priority.",
    },
    {
      icon: Sparkles,
      title: "Timeless Beauty",
      description:
        "Explore jewellery that complements your personality and makes every occasion special.",
    },
  ];

  return (
    <main className="about-page">
      {/* SECTION 01: HERO */}

      <section className="about-hero">
        <div className="about-hero-circle about-circle-one" />
        <div className="about-hero-circle about-circle-two" />

        <div className="about-hero-content">
          <p className="about-eyebrow">Welcome to D'Tarang</p>

          <h1 className="about-hero-title">
            The Art of <span>Elegance</span>
          </h1>

          <div className="about-divider" />

          <p className="about-hero-description">
            Every piece tells a story. Every detail reflects beauty. Discover
            the world of D'Tarang, where jewellery celebrates your individuality
            and unforgettable moments.
          </p>

          <Link to="/collections" className="about-primary-button">
            Explore Collections
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* SECTION 02: OUR STORY */}

      <section className="about-section">
        <div className="about-container about-story-grid">
          <div className="about-brand-visual">
            <div className="about-brand-circle">
              <Gem size={65} strokeWidth={1} />
            </div>

            <h2>D'Tarang</h2>

            <p className="about-brand-subtitle">FINE JEWELLERY</p>

            <div className="about-small-divider" />

            <p className="about-established-label">ESTABLISHED</p>

            <h3>{ESTABLISHED_YEAR}</h3>

            <div className="about-journey-card">
              <p>OUR JOURNEY</p>
              <h4>{years}+</h4>
              <span>Years of Elegance</span>
            </div>
          </div>

          <div className="about-story-content">
            <p className="about-eyebrow about-gold-text">Discover Our Story</p>

            <h2 className="about-section-title">
              More Than Jewellery,
              <span>A Reflection of You.</span>
            </h2>

            <div className="about-divider about-story-divider" />

            <p>
              D'Tarang was established in {ESTABLISHED_YEAR} with a vision to
              create a jewellery shopping destination that celebrates beauty,
              elegance and individuality.
            </p>

            <p>
              We believe jewellery is more than an accessory. It represents
              emotions, memories and special moments that deserve to be
              cherished forever.
            </p>

            <p>
              Our aim is to bring together beautiful collections and a memorable
              shopping experience where every customer can discover something
              that reflects their personal style.
            </p>

            <div className="about-story-stats">
              <div>
                <h3>{ESTABLISHED_YEAR}</h3>
                <p>Year Established</p>
              </div>

              <div>
                <h3>{years}+</h3>
                <p>Years of Journey</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: PHILOSOPHY */}

      <section className="about-philosophy">
        <div className="about-section-content">
          <Star size={36} strokeWidth={1.3} />

          <p className="about-eyebrow">Our Philosophy</p>

          <h2>
            Beauty Lies in the Details.
            <span>Elegance Lives Forever.</span>
          </h2>

          <p>
            At D'Tarang, we believe that true elegance comes from expressing who
            you are. Our philosophy is built around celebrating individuality,
            meaningful moments and the beauty of timeless jewellery.
          </p>
        </div>
      </section>

      {/* SECTION 04: MISSION & VISION */}

      <section className="about-section">
        <div className="about-container">
          <div className="about-section-heading">
            <p className="about-eyebrow about-gold-text">Our Purpose</p>

            <h2>Mission & Vision</h2>

            <div className="about-divider" />
          </div>

          <div className="about-mission-grid">
            <div className="about-mission-card about-mission-dark">
              <div className="about-icon-circle">
                <Heart size={31} />
              </div>

              <p className="about-card-eyebrow">What We Believe In</p>

              <h3>Our Mission</h3>

              <p>
                Our mission is to make jewellery shopping a delightful
                experience by offering elegant collections, dependable service
                and a customer-focused shopping journey.
              </p>
            </div>

            <div className="about-mission-card about-mission-light">
              <div className="about-icon-circle">
                <Award size={31} />
              </div>

              <p className="about-card-eyebrow">Where We Aspire To Be</p>

              <h3>Our Vision</h3>

              <p>
                Our vision is to build a trusted jewellery destination
                recognised for its distinctive collections, timeless designs and
                lasting customer relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05: WHY CHOOSE US */}

      <section className="about-why-section">
        <div className="about-container">
          <div className="about-section-heading">
            <p className="about-eyebrow about-gold-text">
              The D'Tarang Difference
            </p>

            <h2>Why Choose Us?</h2>

            <p>
              Discover the values that shape our brand and define the D'Tarang
              experience.
            </p>
          </div>

          <div className="about-values-grid">
            {values.map((item, index) => {
              const Icon = item.icon;

              return (
                <div className="about-value-card" key={index}>
                  <div className="about-value-icon">
                    <Icon size={30} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 06: BRAND PROMISE */}

      <section className="about-section">
        <div className="about-section-content about-promise">
          <HandHeart size={43} strokeWidth={1.3} />

          <h2>
            Every Moment Deserves
            <span>Something Special.</span>
          </h2>

          <p>
            Thank you for being part of the D'Tarang journey. We look forward to
            making your special moments even more beautiful.
          </p>
        </div>
      </section>

      {/* SECTION 07: CALL TO ACTION */}

      <section className="about-cta">
        <div className="about-section-content">
          <Sparkles size={36} />

          <p className="about-eyebrow">Discover D'Tarang</p>

          <h2>Find Your Perfect Expression.</h2>

          <p>
            Explore our jewellery collections and discover pieces that celebrate
            your personality, elegance and individuality.
          </p>

          <Link to="/collections" className="about-primary-button">
            Explore Our Collections
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
