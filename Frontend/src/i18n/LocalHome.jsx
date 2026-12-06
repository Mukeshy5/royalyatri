import React from 'react'
import HomeHeroPhoto from '../components/HomeHeroPhoto.jsx'
import InternationalToursNotice from '../components/InternationalToursNotice.jsx'
import { internationalPath } from '../seo/travelPages.js'
import { Local } from './Localized.jsx'

const ideas = [
  ['/golden-triangle-tour-india', 'Golden Triangle', 'Delhi’s old neighbourhoods, the Taj Mahal in Agra and Jaipur’s hill forts.'],
  ['/destinations/kerala', 'Kerala', 'Connect Munnar’s tea country with the backwaters near Alleppey.'],
  ['/destinations-in-india/rajasthan', 'Rajasthan', 'Travel between Jaipur, Jodhpur and Udaipur for markets, forts and lakefront walks.'],
  ['/buddhist-tours-in-india', 'Buddhist pilgrimage', 'Build in quiet time at Bodh Gaya, Sarnath and Kushinagar.'],
]

export default function LocalHome({ children }) {
  return <div className="coastal-home">
    <section className="coastal-hero" aria-labelledby="hero-title">
      <div className="coastal-hero-content">
        <div>
          <Local.p className="eyebrow coastal-hero-kicker">Private, family &amp; custom tours</Local.p>
          <Local.h1 id="hero-title">India, at your pace</Local.h1>
          <Local.p className="coastal-hero-description">Tell us where you want to go and how you like to travel. We’ll help you plan an India itinerary with time to enjoy each stop.</Local.p>
          <div className="home-hero-actions">
            <Local.a className="button button-light" href="/contact">Plan a trip</Local.a>
            <Local.a className="button button-ghost" href="#travel-services">Explore travel ideas</Local.a>
          </div>
        </div>
      </div>
      <HomeHeroPhoto />
    </section>
    {children}
    <section className="section seo-content-section" id="travel-services">
      <div className="section-heading"><div><Local.h2>Choose an India itinerary</Local.h2>
        <Local.p>Start with a route that suits your interests, then discuss dates, hotels and transfers with our team.</Local.p></div>
      </div>
      <div className="seo-highlight-grid">
        {ideas.map(([path, name, description]) => (
          <article className="seo-highlight-card" key={path}>
            <h3><Local.a href={path}>{name}</Local.a></h3><Local.p>{description}</Local.p>
          </article>
        ))}
      </div>
    </section>
    <section className="section coastal-international" id="international-tours">
      <div className="section-heading">
        <Local.h2>International tours</Local.h2>
        <Local.a className="text-link" href={internationalPath}>All international destinations</Local.a>
      </div>
      <InternationalToursNotice />
    </section>
  </div>
}
