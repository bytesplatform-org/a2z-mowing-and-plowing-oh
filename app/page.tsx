import { Area } from "./_components/area";
import { Faq } from "./_components/faq";
import { Footer } from "./_components/footer";
import { Hero } from "./_components/hero";
import { Interactions } from "./_components/interactions";
import { Loader } from "./_components/loader";
import { Nav } from "./_components/nav";
import { Process } from "./_components/process";
import { Quote } from "./_components/quote";
import { Seasons } from "./_components/seasons";
import { Services } from "./_components/services";
import { Statement } from "./_components/statement";
import { Work } from "./_components/work";
import { WorldCanvas } from "./_components/world-canvas";

/**
 * One 3D world sits fixed behind the page. Hero and Seasons are transparent
 * windows onto it; every other section is an opaque panel that slides over.
 */
export default function Home() {
  return (
    <>
      <Loader />
      <WorldCanvas />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Statement />
        <Services />
        <Seasons />
        <Process />
        <Work />
        <Area />
        <Faq />
        <Quote />
      </main>
      <Footer />
      <Interactions />
    </>
  );
}
