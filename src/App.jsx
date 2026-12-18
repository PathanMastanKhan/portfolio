import { lazy, Suspense } from "react";
import { Navbar, Hero, Stats, Gallery, CostumeGallery, Contact, Projects, Footer } from "./components";

const StarsCanvas = lazy(() => import("./components/canvas/Stars"));

const App = () => {
  return (
    <div className="relative z-0 bg-primary">
      <Suspense fallback={null}>
        <StarsCanvas />
      </Suspense>

      <div className="relative">
        <Navbar />
        <Hero />
      </div>
      <Stats />
      <Gallery />
      <CostumeGallery />
      <div className="relative z-0">
        <Projects />
        <Contact />
        <Footer />
      </div>
    </div>
  );
};

export default App;
