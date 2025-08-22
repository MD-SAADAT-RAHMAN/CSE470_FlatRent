// src/pages/HomePage.js
import React, { useEffect, useState } from "react";
import "./HomePage.css";
import ApartmentCard from "../components/ApartmentCard";
import { getFeaturedApartments, getTrendingApartments } from "../services/api";

export default function HomePage() {
  // Minimal scroll-reveal with IntersectionObserver
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      entries =>
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  useEffect(() => {
  getFeaturedApartments(6).then(r => setFeatured(r.data)).catch(()=>{});
  // ask for fewer items, and require a small score
  getTrendingApartments(6, { minScore: 0.1 }).then(r => setTrending(r.data)).catch(()=>{});
}, []);

  // Featured / Trending data
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    getFeaturedApartments(8).then(r => setFeatured(r.data)).catch(() => {});
    getTrendingApartments(8).then(r => setTrending(r.data)).catch(() => {});
  }, []);

  return (
    <main className="home">
      {/* ===== HERO ===== */}
      <section
        className="hero"
        style={{
          backgroundImage:
            `linear-gradient(0deg, rgba(11,16,12,.45), rgba(11,16,12,.20)), url('https://images.squarespace-cdn.com/content/v1/61687c3f7fbc096461d80234/ada68130-ea34-4c7d-a678-9077d71dbe5e/ARCH-A-Regional-Coalition-for-Housing+.jpg')`,
        }}
      >
        <div className="container hero__inner">
          <p className="kicker reveal">/ Living Luxury</p>
          <h1 className="hero__title reveal">
            Discover Unmatched <span>Style</span>&nbsp;&amp;&nbsp;<span>Sophistication</span>
          </h1>
          <div className="hero__cta reveal">
            <a href="/apartments" className="btn primary">View Apartments</a>
            <a href="#amenities" className="btn ghost">Amenities</a>
          </div>
        </div>
      </section>

      {/* ===== LIFESTYLE CARDS ===== */}
      <section className="lifestyles">
        <div className="container">
          <p className="kicker reveal"> Apartments</p>
          <h2 className="section-title reveal">
            Apartment styles to fit <span>your lifestyle</span>
          </h2>

          <div className="card-grid">
            <a className="life-card reveal" href="/apartments">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNrssfpEIUvuE_qL3FZynM4U9sUjiHXqFEGm5JUdvV3ASI7ux1V3T0j-MoMUcqOypVJAM&usqp=CAU"
                alt="Studio"
              />
              <div className="life-card__overlay"><h3>Studio Apartment</h3></div>
            </a>

            <a className="life-card reveal" href="/apartments">
              <img
                src="https://www.trulia.com/pictures/thumbs_4/zillowstatic/fp/5a710baed4f2271140b84d3fd79ef7a1-full.jpg"
                alt="Luxury"
              />
              <div className="life-card__overlay"><h3>Luxury Apartment</h3></div>
            </a>

            <a className="life-card reveal" href="/apartments">
              <img
                src="https://images1.apartments.com/i2/bTNy6qF5G1-ow2QzFxkjki1kUH8NE-Wi09h1I_tYP0g/117/1st-avenue-flats-rochester-mn-building-photo.jpg?p=1"
                alt="Deluxe"
              />
              <div className="life-card__overlay"><h3>Deluxe Apartment</h3></div>
            </a>

            <a className="life-card reveal" href="/apartments">
              <img
                src="https://images.squarespace-cdn.com/content/v1/61687c3f7fbc096461d80234/ada68130-ea34-4c7d-a678-9077d71dbe5e/ARCH-A-Regional-Coalition-for-Housing+.jpg"
                alt="One Room"
              />
              <div className="life-card__overlay"><h3>One‑Room Apartment</h3></div>
            </a>
          </div>

          <div className="center reveal">
            <a href="/apartments" className="btn primary">View All Apartments</a>
          </div>
        </div>
      </section>

      {/* ===== FEATURES (DARK) ===== */}
      <section className="features" id="features">
        <div className="container">
          <p className="kicker reveal">/ Our Features</p>
          <h2 className="section-title reveal">
            Apartment tailored to your <span>highest standards</span>
          </h2>

          <div className="feat-grid">
            {[
              { t: "Air Cleaning", d: "Designed to reduce allergens and pollutants." },
              { t: "Ventilation", d: "Balanced airflow keeps your home fresher." },
              { t: "Heating", d: "Efficient comfort for every season." },
              { t: "Water Supply", d: "Reliable & safe, all day every day." },
              { t: "Security", d: "Modern access & surveillance systems." },
              { t: "Planned Construction", d: "Thoughtful layouts and durable finishes." },
            ].map((f, i) => (
              <div className="feat reveal" key={i}>
                <div className="feat__icon">🏡</div>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED ===== */}
      <section className="container" style={{ paddingBlock: "3rem" }}>
        <h2 className="section-title reveal">Featured</h2>
        <div className="apartment-list">
          {featured.map(a => (
            <ApartmentCard key={a._id} apartment={{ ...a, tag: "FEATURED" }} />
          ))}
        </div>
      </section>

      {/* ===== TRENDING ===== */}
      <section className="container" style={{ paddingBlock: "3rem" }}>
        <h2 className="section-title reveal">Trending</h2>
        <div className="apartment-list">
          {trending.map(a => (
            <ApartmentCard key={a._id} apartment={{ ...a, tag: "TRENDING" }} />
          ))}
        </div>
      </section>

      {/* ===== AMENITIES ===== */}
      <section className="amenities" id="amenities">
        <div className="container">
          <p className="kicker reveal">/ Our Amenities</p>
          <h2 className="section-title reveal">
            Unmatched comfort, every <span>step of the way</span>
          </h2>

          <div className="amen-grid">
            {[
              "Available for Rent",
              "Properly Planned",
              "Fixed Wardrobe",
              "Kids Play Area",
              "Art Gallery Space",
              "Planned Construction",
            ].map((label, i) => (
              <div className="amen-card reveal" key={i}>
                <div className="amen-ico">✨</div>
                <h3>{label}</h3>
                <p>Clean, modern, and designed for healthier living with thoughtful details.</p>
                <a href="/apartments" className="amen-link">Read more →</a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
