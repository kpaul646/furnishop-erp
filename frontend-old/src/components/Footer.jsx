import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-gray-900 to-black text-gray-300">
      {/* Wave Divider */}
      <div className="absolute top-0 left-0 right-0 transform -translate-y-full">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 50C240 100 480 0 720 50C960 100 1200 0 1440 50V100H0V50Z" fill="#111827" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-3xl">S</span> FurniShop
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Kenya's premier furniture destination. Quality craftsmanship, affordable prices, delivered to your doorstep.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <Link to="/products" className="block text-gray-400 hover:text-amber-400 transition">Products</Link>
              <Link to="/register" className="block text-gray-400 hover:text-amber-400 transition">Create Account</Link>
              <Link to="/login" className="block text-gray-400 hover:text-amber-400 transition">Sign In</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-4">Contact Us</h4>
            <div className="space-y-2 text-sm text-gray-400">
              <p className="flex items-center gap-2"><span>S</span> Nairobi, Kenya</p>
              <p className="flex items-center gap-2"><span>P</span> +254 700 000 000</p>
              <p className="flex items-center gap-2"><span>M</span> info@furnishop.co.ke</p>
              <p className="flex items-center gap-2"><span>C</span> Mon - Sat: 8AM - 6PM</p>
            </div>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-white font-bold mb-4">Follow Us</h4>
            <div className="flex gap-3 mb-6">
              {[
                { name: 'Facebook', icon: 'f', color: 'hover:bg-blue-600', link: 'https://facebook.com/furnishop' },
                { name: 'Instagram', icon: 'I', color: 'hover:bg-pink-600', link: 'https://instagram.com/furnishop' },
                { name: 'Twitter X', icon: 'X', color: 'hover:bg-gray-600', link: 'https://x.com/furnishop' },
                { name: 'TikTok', icon: 'T', color: 'hover:bg-black', link: 'https://tiktok.com/@furnishop' },
              ].map(social => (
                <a key={social.name} href={social.link} target="_blank" rel="noopener noreferrer"
                  className={'w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-bold transition-all transform hover:scale-110 hover:shadow-lg ' + social.color}
                  title={social.name}>
                  {social.icon}
                </a>
              ))}
            </div>
            <div className="flex gap-3">
              {[
                { name: 'YouTube', icon: 'Y', link: 'https://youtube.com/@furnishop' },
                { name: 'WhatsApp', icon: 'W', link: 'https://wa.me/254700000000' },
                { name: 'LinkedIn', icon: 'L', link: 'https://linkedin.com/company/furnishop' },
              ].map(social => (
                <a key={social.name} href={social.link} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white text-sm font-bold transition-all transform hover:scale-110 hover:shadow-lg hover:bg-amber-600"
                  title={social.name}>
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
          <p>&copy; 2026 FurniShop. All rights reserved.</p>
          <div className="flex gap-4 mt-3 md:mt-0">
            <a href="#" className="hover:text-amber-400 transition">Privacy Policy</a>
            <a href="#" className="hover:text-amber-400 transition">Terms of Service</a>
            <a href="#" className="hover:text-amber-400 transition">Return Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
