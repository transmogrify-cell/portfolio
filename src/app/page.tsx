import type { Metadata } from "next";
import { SITE, profile, socials } from "@/content/profile";
import { About } from "@/sections/About";
import { Contact } from "@/sections/Contact";
import { Hero } from "@/sections/Hero";
import { Journey } from "@/sections/Journey";
import { OpenSource } from "@/sections/OpenSource";
import { Playground } from "@/sections/Playground";
import { Skills } from "@/sections/Skills";
import { Work } from "@/sections/Work";

const card = { url: `${SITE.url}/og/home.jpg`, width: 1200, height: 630, alt: "Himanshu Chandela's name in melting letters above a snow globe" };
export const metadata: Metadata = {
  alternates: { canonical: `${SITE.url}/` },
  openGraph: { type: "profile", firstName: profile.first, lastName: profile.last, title: SITE.title, description: SITE.description, url: `${SITE.url}/`, siteName: SITE.name, locale: "en_IN", images: [card] },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, images: [card] },
};

const person = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: SITE.name,
    url: `${SITE.url}/`,
    image: `${SITE.url}/himanshu-photo.webp`,
    email: `mailto:${profile.email}`,
    jobTitle: "Software developer",
    description: profile.intro,
    address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "IN" },
    affiliation: { "@type": "CollegeOrUniversity", name: profile.study.school },
    sameAs: socials.map((s) => s.href),
  },
};

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Hero />
      <About />
      <Work />
      <OpenSource />
      <Skills />
      <Journey />
      <Playground />
      <Contact />
    </main>
  );
}
