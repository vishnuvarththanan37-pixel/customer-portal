import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-dark text-white">
      <Header />

      {/* ── Hero Banner ───────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background Image with Dark Overlay */}
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/beautiful-luxury-outdoor-swimming-pool-hotel-resort.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-dark/80 via-dark/70 to-dark/80" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
          <h1 className="text-8xl md:text-9xl lg:text-[12rem] font-bold mb-16 drop-shadow-2xl leading-[0.9]">
            <span className="text-white block mb-2">RESTAURANT</span>
            <span className="text-primary block">OCEAN VIEW</span>
          </h1>

          {/* CTA Buttons */}
          <div className="flex gap-5 justify-center flex-wrap mb-20">
            <Link
              to="/menu"
              className="px-10 py-4 bg-primary hover:bg-primary/90 text-white font-semibold text-base transition-all duration-300 flex items-center gap-2.5 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              <span className="text-lg">📋</span>
              <span>EXPLORE OUR MENU</span>
            </Link>
            {user ? (
              <Link
                to="/reservations/add"
                className="px-10 py-4 bg-white hover:bg-gray-50 text-gray-900 font-semibold text-base transition-all duration-300 flex items-center gap-2.5 shadow-xl hover:shadow-2xl hover:scale-105"
              >
                <span className="text-lg">📋</span>
                <span>BOOK A TABLE NOW</span>
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-10 py-4 bg-white hover:bg-gray-50 text-gray-900 font-semibold text-base transition-all duration-300 flex items-center gap-2.5 shadow-xl hover:shadow-2xl hover:scale-105"
              >
                <span className="text-lg">📋</span>
                <span>BOOK A TABLE NOW</span>
              </Link>
            )}
          </div>

          {/* Slider Indicator */}
          <div className="absolute right-12 top-1/2 -translate-y-1/2 flex flex-col gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-white/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-primary shadow-lg" />
            <div className="w-2.5 h-2.5 rounded-full bg-white/50" />
          </div>
        </div>
      </section>

      {/* ── About Us Section ──────────────────────────────────────── */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-6xl md:text-7xl font-bold mb-6">
              <span className="text-gray-800">ABOUT</span>
              <span className="text-primary"> US</span>
            </h2>
            <p className="text-lg text-gray-500 max-w-3xl mx-auto leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec ex neque, sodales accumsan sapien et, auctor vulputate quam donec vitae consectetur turpis
            </p>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side – Text */}
            <div>
              <h3 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
                FINEST AND LUXURIOUS RESTAURANT IN THE TOWN
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque varius iaculis gravida. Nunc vel maximus libero. Quisque ligula nisi, hendrerit et scelerisque et, scelerisque vitae magna. Integer sollicitudin, ex auctor iaculis tempor, mauris odio accumsan odio.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque varius iaculis gravida. Nunc vel maximus libero. Quisque ligula nisi, hendrerit et scelerisque et, scelerisque vitae magna. Integer sollicitudin, ex auctor iaculis tempor, mauris odio accumsan odio.
              </p>
              <Link
                to="/about"
                className="inline-block px-8 py-3 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                KNOW MORE ABOUT US &gt;&gt;
              </Link>
            </div>

            {/* Right Side – Image Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
                <img src="/2419.jpg" alt="Luxury Resort Pool" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-square rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
                <img src="/3970.jpg" alt="Resort Swimming Pool" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-square rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
                <img src="/3972.jpg" alt="Tropical Resort Pool" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-square rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
                <img src="/4856.jpg" alt="Luxury Resort Bungalows" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Explore Rooms Section ─────────────────────────────────── */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-6xl md:text-7xl font-bold mb-6">
              <span className="text-gray-800">EXPLORE</span>
              <span className="text-primary"> ROOMS</span>
            </h2>
            <p className="text-lg text-gray-500 max-w-3xl mx-auto leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec ex neque, sodales accumsan sapien et, auctor vulputate quam donec vitae consectetur turpis
            </p>
          </div>

          {/* Room Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* Room 1 */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="aspect-video overflow-hidden">
                <img src="/2150497261.jpg" alt="Super Deluxe Room" className="w-full h-full object-cover" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-800">SUPER DELUXE</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-semibold">LKR 1200/Night</span>
                    <div className="flex text-primary">★★★★★</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1"><span>🛏️</span><span>3 Bedrooms</span></div>
                  <div className="flex items-center gap-1"><span>📶</span><span>Wifi</span></div>
                </div>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum orci nulla, fermentum in faucibus a, interdum eu nibh.
                </p>
                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition">VIEW DETAILS</button>
                  <button className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition">BOOK NOW</button>
                </div>
              </div>
            </div>

            {/* Room 2 */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="aspect-video overflow-hidden">
                <img src="/2150497265.jpg" alt="Junior Suite Room" className="w-full h-full object-cover" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-800">JUNIOR SUITE</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-semibold">LKR 1200/Night</span>
                    <div className="flex text-primary">★★★★★</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1"><span>🛏️</span><span>3 Bedrooms</span></div>
                  <div className="flex items-center gap-1"><span>📶</span><span>Wifi</span></div>
                </div>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum orci nulla, fermentum in faucibus a, interdum eu nibh.
                </p>
                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition">VIEW DETAILS</button>
                  <button className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition">BOOK NOW</button>
                </div>
              </div>
            </div>

            {/* Room 3 */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
              <div className="aspect-video overflow-hidden">
                <img src="/2150497284.jpg" alt="Executive Suite Room" className="w-full h-full object-cover" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-800">EXECUTIVE SUITE</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-semibold">LKR 1200/Night</span>
                    <div className="flex text-primary">★★★★★</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1"><span>🛏️</span><span>3 Bedrooms</span></div>
                  <div className="flex items-center gap-1"><span>📶</span><span>Wifi</span></div>
                </div>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum orci nulla, fermentum in faucibus a, interdum eu nibh.
                </p>
                <div className="flex gap-3">
                  <button className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition">VIEW DETAILS</button>
                  <button className="flex-1 px-4 py-2 bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg transition">BOOK NOW</button>
                </div>
              </div>
            </div>
          </div>

          {/* Explore All Rooms */}
          <div className="text-center">
            <Link to="/menu" className="inline-block px-8 py-3 bg-gray-800 hover:bg-gray-900 text-white font-semibold rounded-lg transition shadow-lg">
              EXPLORE ALL ROOMS &gt;&gt;
            </Link>
          </div>
        </div>
      </section>

      {/* ── Reviews Section ───────────────────────────────────────── */}
      <section
        className="relative py-20 bg-fixed bg-center bg-cover"
        style={{ backgroundImage: "url('/2419.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/70" />

        <div className="relative max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-6xl md:text-7xl font-bold mb-6">
              <span className="text-white">EXPLORE</span>
              <span className="text-primary"> REVIEWS</span>
            </h2>
            <p className="text-lg text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec ex neque, sodales accumsan
              sapien et, auctor vulputate quam donec vitae consectetur turpis
            </p>
          </div>

          {/* Reviews Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
            {/* Review 1 */}
            <div className="bg-white rounded-xl shadow-xl p-8 flex flex-col md:flex-row items-center gap-6">
              <img src="/2150497261.jpg" alt="Guest Ketty Perry" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
              <div className="flex-1 text-left">
                <p className="text-gray-600 leading-relaxed mb-4">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod tortor vitae nisi
                  pharetra egestas. Sed egestas sapien libero.
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-primary uppercase tracking-wide">KETTY PERRY</p>
                    <p className="text-sm text-gray-500">Australia</p>
                  </div>
                  <div className="text-3xl text-primary">&ldquo;</div>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white rounded-xl shadow-xl p-8 flex flex-col md:flex-row items-center gap-6">
              <img src="/2150497265.jpg" alt="Guest Micheal Clordy" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
              <div className="flex-1 text-left">
                <p className="text-gray-600 leading-relaxed mb-4">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed euismod tortor vitae nisi
                  pharetra egestas. Sed egestas sapien libero.
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-primary uppercase tracking-wide">MICHEAL CLORDY</p>
                    <p className="text-sm text-gray-500">Germany</p>
                  </div>
                  <div className="text-3xl text-primary">&ldquo;</div>
                </div>
              </div>
            </div>
          </div>

          {/* Slider Dots */}
          <div className="flex justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white/50" />
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="w-2 h-2 rounded-full bg-white/50" />
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <Footer />
    </div>
  );
}
