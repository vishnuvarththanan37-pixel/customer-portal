import { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

interface GalleryImage {
  id: number;
  url: string;
  title: string;
  category: 'interior' | 'food' | 'events';
}

const images: GalleryImage[] = [
  { id: 1, url: '/2419.jpg',       title: 'Infinity Pool at Sunset',  category: 'interior' },
  { id: 2, url: '/3970.jpg',       title: 'Poolside Lounge Area',     category: 'interior' },
  { id: 3, url: '/3972.jpg',       title: 'Tropical Garden Pool',     category: 'interior' },
  { id: 4, url: '/4856.jpg',       title: 'Beachfront Villas',        category: 'interior' },
  { id: 5, url: '/2150497261.jpg', title: 'Super Deluxe Room',        category: 'events' },
  { id: 6, url: '/2150497265.jpg', title: 'Junior Suite Interior',    category: 'events' },
  { id: 7, url: '/2150497284.jpg', title: 'Executive Suite Balcony',  category: 'events' },
];

type Category = 'all' | 'interior' | 'food' | 'events';

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);

  const filteredImages = selectedCategory === 'all'
    ? images
    : images.filter(img => img.category === selectedCategory);

  const categories: { label: string; value: Category }[] = [
    { label: 'All', value: 'all' },
    { label: 'Interior', value: 'interior' },
    { label: 'Food', value: 'food' },
    { label: 'Events', value: 'events' },
  ];

  return (
    <div className="min-h-screen bg-dark text-white">
      <Header />

      {/* Page Header / Hero */}
      <section className="relative h-64 md:h-72 lg:h-80 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/3972.jpg')" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3">
            PHOTO <span className="text-primary">GALLERY</span>
          </h1>
          <p className="text-sm md:text-base text-gray-300">
            <Link to="/" className="hover:text-primary transition">Home</Link>
            <span className="mx-2 text-gray-500">/</span>
            <span className="text-primary font-semibold">Gallery</span>
          </p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-4 justify-center flex-wrap">
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                selectedCategory === cat.value ? 'bg-primary' : 'bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredImages.map(image => (
            <div
              key={image.id}
              onClick={() => setLightboxImage(image)}
              className="bg-white/5 rounded-xl overflow-hidden border border-gray-800 hover:bg-white/10 transition cursor-pointer group"
            >
              <div className="aspect-square bg-slate-700 relative overflow-hidden">
                <img src={image.url} alt={image.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 text-white font-semibold">Click to view</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold">{image.title}</h3>
                <p className="text-xs text-slate-300 capitalize">{image.category}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
        >
          <div className="max-w-4xl w-full">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 text-white text-4xl hover:text-primary transition"
            >
              &times;
            </button>
            <div className="bg-white/10 rounded-xl p-4">
              <div className="aspect-video bg-slate-700 rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                <img src={lightboxImage.url} alt={lightboxImage.title} className="w-full h-full object-contain" />
              </div>
              <h3 className="text-2xl font-bold text-center">{lightboxImage.title}</h3>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

