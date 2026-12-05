import React from "react";
import { Link } from "react-router-dom";
import {
  Gem,
  Heart,
  ShieldCheck,
  Sparkles,
  Award,
  ArrowRight,
} from "lucide-react";

const ESTABLISHED_YEAR = 2024; // Replace with your actual establishment year

export default function About() {
  const currentYear = new Date().getFullYear();
  const years = currentYear - ESTABLISHED_YEAR;

  const features = [
    {
      icon: Gem,
      title: "Elegant Collections",
      description:
        "Explore jewellery collections designed to complement your personal style and special moments.",
    },
    {
      icon: ShieldCheck,
      title: "Quality & Trust",
      description:
        "We aim to provide a reliable shopping experience with attention to quality and customer satisfaction.",
    },
    {
      icon: Heart,
      title: "Customer First",
      description:
        "Your satisfaction matters to us. We strive to make every shopping experience special.",
    },
    {
      icon: Sparkles,
      title: "Timeless Style",
      description:
        "Discover designs that bring elegance, beauty and individuality to every occasion.",
    },
  ];

  return (
    <div className="bg-[#faf8f4] text-[#49372b] min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-[#30251f] text-white py-24 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute w-80 h-80 border border-[#d6b477] rounded-full -top-32 -right-20" />
          <div className="absolute w-64 h-64 border border-[#d6b477] rounded-full -bottom-32 -left-20" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <p className="uppercase tracking-[5px] text-[#d6b477] text-sm mb-5">
            The Story Behind Our Brand
          </p>

          <h1 className="text-4xl md:text-6xl font-serif mb-6">
            About <span className="text-[#d6b477]">D'Tarang</span>
          </h1>

          <p className="max-w-2xl mx-auto text-gray-300 text-base md:text-lg leading-8">
            Jewellery is more than an accessory. It is an expression of
            elegance, personality and memories. Welcome to D'Tarang, where every
            collection celebrates your style.
          </p>
        </div>
      </section>

      {/* Brand Story */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-14 items-center">
          <div className="relative">
            <div className="bg-[#eee4d5] rounded-2xl aspect-4/5 flex items-center justify-center overflow-hidden">
              <div className="text-center p-8">
                <Gem size={100} className="text-[#b08a50] mx-auto mb-5" />
                <h2 className="text-4xl font-serif text-[#49372b]">D'Tarang</h2>
                <p className="text-[#a67c43] tracking-[4px] mt-3">
                  ELEGANCE REDEFINED
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="uppercase tracking-[4px] text-[#a67c43] text-sm mb-4">
              Our Story
            </p>

            <h2 className="text-3xl md:text-4xl font-serif mb-6">
              A Journey of Beauty, Elegance & Trust
            </h2>

            <p className="text-gray-600 leading-8 mb-5">
              D'Tarang was established in {ESTABLISHED_YEAR} with a vision to
              create a jewellery shopping destination that celebrates beauty,
              individuality and elegance.
            </p>

            <p className="text-gray-600 leading-8 mb-5">
              We believe that every piece of jewellery tells a story. From
              everyday styling to memorable occasions, our aim is to help
              customers find pieces that reflect their personality and make
              every moment special.
            </p>

            <p className="text-gray-600 leading-8">
              At D'Tarang, we continue to focus on elegant collections, customer
              satisfaction and a memorable shopping experience.
            </p>

            <div className="mt-9 border-l-4 border-[#b08a50] pl-5">
              <h3 className="text-4xl font-serif text-[#a67c43]">
                {ESTABLISHED_YEAR}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Year of Establishment
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {years >= 0 ? `${years} years of our journey` : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-[#eee7dc] py-20 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="bg-white p-9 rounded-2xl shadow-sm">
            <Heart size={35} className="text-[#b08a50] mb-5" />
            <h2 className="text-2xl font-serif mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-8">
              Our mission is to make jewellery shopping a delightful experience
              by offering elegant collections, dependable service and
              customer-focused experiences.
            </p>
          </div>

          <div className="bg-[#30251f] text-white p-9 rounded-2xl shadow-sm">
            <Award size={35} className="text-[#d6b477] mb-5" />
            <h2 className="text-2xl font-serif mb-4">Our Vision</h2>
            <p className="text-gray-300 leading-8">
              Our vision is to build a trusted jewellery brand recognised for
              its elegance, distinctive collections and lasting customer
              relationships.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <p className="text-[#a67c43] uppercase tracking-[4px] text-sm mb-4">
            The D'Tarang Difference
          </p>

          <h2 className="text-3xl md:text-4xl font-serif">Why Choose Us?</h2>

          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Discover what makes the D'Tarang shopping experience special.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="bg-white border border-[#eee5d8] rounded-xl p-7 text-center hover:shadow-lg transition duration-300"
              >
                <div className="w-16 h-16 rounded-full bg-[#f5eee3] flex items-center justify-center mx-auto mb-5">
                  <Icon size={30} className="text-[#a67c43]" />
                </div>

                <h3 className="font-semibold text-lg mb-3">{feature.title}</h3>

                <p className="text-sm text-gray-500 leading-7">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call To Action */}
      <section className="bg-[#30251f] text-white py-20 px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-serif mb-5">
          Find Your Perfect Expression
        </h2>

        <p className="text-gray-300 max-w-xl mx-auto mb-9 leading-7">
          Explore the D'Tarang collection and discover jewellery that celebrates
          your individuality.
        </p>

        <Link
          to="/shop"
          className="inline-flex items-center gap-3 bg-[#d6b477] text-[#30251f] px-8 py-4 rounded-md font-semibold hover:bg-[#c5a15f] transition"
        >
          Explore Collection
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
