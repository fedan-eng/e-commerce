import React from "react";
import { SOCIAL_URLS } from "@/lib/socials";
import { STORE_CATEGORIES } from "@/lib/categories";
import { SITE_URL, MAGFLEX_PATH, jsonLdHtml } from "@/lib/seo";
import BundleHeroCarousel from "@/components/landing/BundleHeroCarousel";
import ComboDeals from "@/components/landing/ComboDeals";
import StoryHero from "@/components/landing/StoryHero";
import BestSellers from "@/components/landing/BestSellers";
import WhatsAppReviews from "@/components/landing/WhatsAppReviews";
import Anniversary from "@/components/landing/Anniversary";
import Creators from "@/components/landing/Creators";
// import FeaturedBlog from "@/components/landing/FeaturedBlog";
import Marquee from "@/components/landing/Marquee";
import NeedsPower from "@/components/landing/NeedsPower";
// import VideoAnimation from "@/components/landing/VideoAnimation";
import MadeFor from "@/components/landing/MadeFor";
import Banner from "@/components/landing/Banner";
import { getWhatsAppReviews } from "@/lib/whatsappReviews";
import { getFeaturedProducts, getLiveBundles } from "@/lib/products";
import BlackFridayHero from "@/components/blackfriday/BlackFridayHero";
import FlashDeals from "@/components/blackfriday/FlashDeals";
import XmasLine from "@/components/XmasLine";
import { blackFridayPhase } from "@/lib/blackFriday";
import { getDealCards } from "@/lib/deals";
import { connectDB } from "@/lib/db";

// The flash deals for the first paint; the browser fetches fresh stock counts straight after
async function dealCardsOrEmpty() {
  try {
    await connectDB();
    return (await getDealCards()).deals;
  } catch (err) {
    console.error("Landing flash deals:", err);
    return [];
  }
}

// Rebuilt hourly, and straight away when an admin edits the WhatsApp reviews
export const revalidate = 3600;

export const metadata = {
  title: "Buy Power Banks, Wearables, Chargers & Tech in Nigeria | FIL Store Online",
  description: "Shop original power banks, wireless earbuds, phone chargers & tech accessories online in Nigeria. Best prices, fast delivery in Lagos, Abuja, Port Harcourt. Pay on delivery available. Trusted online tech store.",
  keywords: "best power bank in Nigeria, #1 best selling power bank in Nigeria, best selling power banks Nigeria, buy power bank online Nigeria, power bank price in Nigeria, original power bank Nigeria, magnetic power bank Nigeria, 20000mAh power bank price in Nigeria, power bank for NEPA outage, best online tech store in Nigeria, wireless earbuds Nigeria, phone charger Nigeria, buy tech accessories online Nigeria, fast delivery Lagos, gadget store Lagos",
  openGraph: {
    title: "Buy Power Banks, Wearables, Chargers & Tech in Nigeria | FIL Store Online",
    description: "Shop original power banks, wireless earbuds, phone chargers & tech accessories online in Nigeria. Best prices, fast delivery in Lagos, Abuja, Port Harcourt. Pay on delivery available.",
    url: SITE_URL,
    siteName: 'FIL Store',
    images: [
      {
        url: `${SITE_URL}/fillogo.png`,
        width: 1200,
        height: 630,
        alt: 'FIL Store - Tech Products Nigeria',
      },
    ],
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Buy Power Banks, Wearables, Chargers & Tech in Nigeria | FIL Store Online",
    description: "Shop original power banks, wireless earbuds, phone chargers & tech accessories online in Nigeria. Best prices, fast delivery in Lagos, Abuja, Port Harcourt. Pay on delivery available.",
    images: [`${SITE_URL}/fillogo.png`],
  },
  verification: {
    google: "F4YtRJObu3UIQ0aKa9qg3vBcTduL3MxF5mlHoxLyr94",
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Shown in the hero and Combo Deals until Snap Trio and Thunder Trio are created as bundle
// products in the admin; then the real products take over ("Shop now" opens them and "Buy now"
// adds them to the cart). Remove once they exist.
const R2 = "https://pub-2808252d92f04792b5072c00044ff5b2.r2.dev";
const PREVIEW_BUNDLES = [
  { _id: "preview-snap-trio", name: "Snap Trio", price: 29500, originalPrice: 38000, image: `${R2}/SnapTrio.png`, bundleItems: [{ quantity: 3 }], href: "/products/power-banks" },
  { _id: "preview-thunder-trio", name: "Thunder Trio", price: 32500, originalPrice: 48500, image: `${R2}/ThunderTrio.png`, bundleItems: [{ quantity: 3 }], href: "/products/power-banks" },
];

const page = async () => {
  // Black Friday takes over the top of the page from now until the end of Sun 29 Nov
  const blackFriday = blackFridayPhase() !== "over";
  const [reviewChats, featuredProducts, bundles, flashDeals] = await Promise.all([
    getWhatsAppReviews("home"),
    getFeaturedProducts(),
    getLiveBundles(),
    blackFriday ? dealCardsOrEmpty() : [],
  ]);
  // A combo without its own hero slide image uses the matching preview art (SnapTrio.png…),
  // not its card art
  const heroArt = (b) => b.heroImage || PREVIEW_BUNDLES.find((p) => p.name.toLowerCase() === b.name.trim().toLowerCase())?.image || "";
  const combos = bundles.length > 0 ? bundles.map((b) => ({ ...b, heroImage: heroArt(b) })) : PREVIEW_BUNDLES;

  const baseUrl = SITE_URL;

  // 1. The site itself (Google shows this name above results)
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "FIL Store",
    "alternateName": ["Filstore", "FIL"],
    "url": baseUrl,
  };

  // 2. Organization Schema (Enhanced for Google Recognition)
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "name": "FIL Store",
    "alternateName": "Fedan Investment Limited",
    "url": baseUrl,
    "logo": `${baseUrl}/fillogo.png`,
    "description": "FIL Store is Nigeria's leading online retailer for quality tech products including power banks, smartwatches, phone chargers, and electronic accessories. We deliver authentic products at competitive prices nationwide.",
    "foundingDate": "1994",
    "contactPoint": [
      {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "telephone": "+2347018900705",
        "email": "filsmteam@gmail.com",
        "areaServed": "NG",
        "availableLanguage": ["en"]
      }
    ],
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "20 Fedan St, Ojo, Lagos 102113, Lagos",
      "addressLocality": "Lagos",
      "addressRegion": "Lagos",
      "postalCode": "102113",
      "addressCountry": "NG"
    },
    "sameAs": SOCIAL_URLS,
    "areaServed": [
      {
        "@type": "City",
        "name": "Lagos"
      },
      {
        "@type": "City",
        "name": "Abuja"
      },
      {
        "@type": "City",
        "name": "Port Harcourt"
      }
    ]
  };

  // 3. The main sections, in the order we'd like them as sitelinks under the homepage result
  const navigation = [
    ...STORE_CATEGORIES.map((c) => ({ name: c.title, url: `${baseUrl}/products/${c.slug}` })),
    { name: "FIL MagFlex Power Bank", url: `${baseUrl}${MAGFLEX_PATH}` },
    { name: "Contact Us", url: `${baseUrl}/contact` },
    { name: "Blog", url: `${baseUrl}/blog` },
  ];
  const navigationJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": navigation.map((item, i) => ({
      "@type": "SiteNavigationElement",
      "position": i + 1,
      ...item,
    })),
  };

  return (
    <div className="bg-white overflow-x-clip text-black">
      {[websiteJsonLd, organizationJsonLd, navigationJsonLd].map((data) => (
        <script key={data["@type"]} type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(data)} />
      ))}

      {blackFriday ? (
        <>
          {/* Black Friday: the countdown hero and the flash deals up top, then reviews and
              creators; the usual sections follow. Combo Deals are paused while it runs. */}
          <BlackFridayHero initialDeals={flashDeals} />
          <FlashDeals initialDeals={flashDeals} />
          <WhatsAppReviews chats={reviewChats}/>
          <Creators/>
          <Marquee/>
          <StoryHero />
          <NeedsPower/>
          <BestSellers initialProducts={featuredProducts}/>
          <MadeFor/>
          <Anniversary/>
          <Banner/>
        </>
      ) : (
      <>
      {/* A slide per bundle in stock (the preview ones until there are any), then
          "Power your Story" and Combo Deals */}
      <BundleHeroCarousel bundles={combos} />
      <Marquee/>
      <StoryHero />
      <XmasLine />
      <ComboDeals bundles={combos} />
      <NeedsPower/>
      <BestSellers initialProducts={featuredProducts}/>
      <XmasLine />
      <WhatsAppReviews chats={reviewChats}/>
      <XmasLine />
      {/* <VideoAnimation/> */}
      <MadeFor/>
      <Anniversary/>
      <Creators/>
      {/* <FeaturedBlog/> */}
      <Banner/>
      </>
      )}
    </div>
  );
};

export default page;