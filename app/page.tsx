import { SiteHeader } from "@/components/site/site-header"
import { Hero } from "@/components/site/hero"
import { MenuSection } from "@/components/site/menu-section"
import { CraftSection, Marquee, OrderCta, SiteFooter } from "@/components/site/sections"
import { ReviewsSection } from "@/components/site/reviews-section"
import { Reveal } from "@/components/site/reveal"

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Marquee />
        <CraftSection />
        <ReviewsSection />
        <MenuSection />
        <OrderCta />
      </main>
      <SiteFooter />
      <Reveal />
    </>
  )
}
