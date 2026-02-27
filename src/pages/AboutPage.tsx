import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-dark text-white">
      <Header />

      {/* Page Header / Hero */}
      <section className="relative h-64 md:h-72 lg:h-80 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/beautiful-luxury-outdoor-swimming-pool-hotel-resort.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3">
            ABOUT <span className="text-primary">US</span>
          </h1>
          <p className="text-sm md:text-base text-gray-300">
            <Link to="/" className="hover:text-primary transition">Home</Link>
            <span className="mx-2 text-gray-500">/</span>
            <span className="text-primary font-semibold">About</span>
          </p>
        </div>
      </section>

      {/* Main Content Section */}
      <section className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Side – Text */}
          <div className="space-y-5 lg:col-span-5">
            <p className="text-sm font-semibold tracking-[0.3em] text-primary uppercase">
              Explore More About Us
            </p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800">
              Finest And Luxurious Resort In The Town
            </h2>
            <p className="text-gray-600 leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis porta velit eu nisi consequat
              dictum. Maecenas accumsan tempor neque sed mattis. Morbi quis nunc pharetra, suscipit
              lacus quis, pharetra dignissim nibh a nunc aliquet.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis porta velit eu nisi consequat
              dictum. Maecenas accumsan tempor neque sed mattis.
            </p>
            <Link
              to="/contact"
              className="inline-block px-8 py-3 bg-primary hover:bg-primary/90 text-white font-semibold rounded-full transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              KNOW MORE ABOUT US &gt;&gt;
            </Link>
          </div>

          {/* Right Side – Image Stack */}
          <div className="relative flex gap-6 justify-center lg:justify-end lg:col-span-7">
            <div className="w-1/2 lg:w-2/5 rounded-3xl overflow-hidden shadow-2xl">
              <img src="/2419.jpg" alt="Resort infinity pool" className="w-full h-full object-cover" />
            </div>
            <div className="w-1/2 lg:w-2/5 rounded-3xl overflow-hidden shadow-2xl">
              <img src="/3970.jpg" alt="Luxury pool view" className="w-full h-full object-cover" />
            </div>
            {/* Experience Badge */}
            <div className="hidden lg:flex absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white text-dark px-6 py-4 rounded-xl shadow-2xl border border-primary/20 items-center gap-3">
              <div className="text-4xl font-bold text-primary leading-none">19</div>
              <div className="text-[11px] font-semibold uppercase tracking-wide">
                Years<br />Experience<br />Working
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className="relative py-14 md:py-16 lg:py-20 bg-fixed bg-center bg-cover"
        style={{ backgroundImage: "url('/beautiful-luxury-outdoor-swimming-pool-hotel-resort.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            <div className="space-y-2">
              <div className="text-4xl mb-2">🧳</div>
              <div className="text-4xl md:text-5xl font-bold tracking-tight">264</div>
              <div className="h-[2px] w-10 bg-primary mx-auto" />
              <div className="text-xs md:text-sm uppercase tracking-[0.3em] text-gray-300">Rooms</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl mb-2">👥</div>
              <div className="text-4xl md:text-5xl font-bold tracking-tight">576</div>
              <div className="h-[2px] w-10 bg-primary mx-auto" />
              <div className="text-xs md:text-sm uppercase tracking-[0.3em] text-gray-300">Staffs</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl mb-2">🍸</div>
              <div className="text-4xl md:text-5xl font-bold tracking-tight">487</div>
              <div className="h-[2px] w-10 bg-primary mx-auto" />
              <div className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-gray-300">Restaurant &amp; Bars</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl mb-2">🏆</div>
              <div className="text-4xl md:text-5xl font-bold tracking-tight">320</div>
              <div className="h-[2px] w-10 bg-primary mx-auto" />
              <div className="text-xs md:text-sm uppercase tracking-[0.3em] text-gray-300">Awards</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

