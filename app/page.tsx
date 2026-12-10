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

/**
 * Hero and Seasons are sticky photo stages; every other section is an opaque
 * panel that slides over the one before it.
 */
export default function Home() {
  return (
    <>
      <Loader />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Services />
        <Area />
        <Quote />
        <Statement />
        <Seasons />
        <Process />
        <Work />
        <Faq />
      </main>
      <Footer />
      <Interactions />
    </>
  );
}
