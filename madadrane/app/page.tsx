import Header from "@/components/header";
import HomeHero from "@/components/home-hero";
import ClientLogoMarquee from "@/components/client-logo-marquee";
import HomeSections from "@/components/home-sections";
import ContactSection from "@/components/contact-section";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <main className="agency-site">
      <Header />
      <HomeHero />
      <ClientLogoMarquee />
      <HomeSections />
      <ContactSection />
      <Footer />
    </main>
  );
}
