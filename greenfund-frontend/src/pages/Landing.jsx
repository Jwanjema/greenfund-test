import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Landing = () => {
  return (
  <div className="min-h-screen flex flex-col bg-gradient-hero">
      {/* Header */}
      <header className="w-full border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
            <span className="material-symbols-outlined text-primary">eco</span>
            <span>
              <span className="text-primary">Green</span>
              <span className="text-accent">Fund</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 muted">
            <Link to="/landing" className="hover:text-primary">Home</Link>
            <a href="#about" className="hover:text-primary">About</a>
            <Link to="/login" className="hover:text-primary">Login</Link>
            <Link to="/register" className="btn-soft">Get Started</Link>
          </nav>
          <div className="md:hidden">
            <Link to="/register" className="btn-cta">Get Started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
  <section className="relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0 h-128 pointer-events-none -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/80 via-secondary/30 to-transparent"></div>
          <img
            src="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=2000&q=80"
            alt="Green field"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-black/20 mix-blend-multiply"></div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="pt-32 pb-12 md:pt-40 md:pb-20">
            <div className="text-center pb-12 md:pb-16">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-4 text-white">
                Cultivate a Greener Future — Smarter, Greener Farming
              </h1>
              <div className="max-w-3xl mx-auto">
                <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                  AI-driven soil analysis, emissions tracking, and crop recommendations tailored to your farm — all in one place.
                </p>
                <div
                  className="max-w-xs mx-auto sm:max-w-none sm:flex sm:justify-center"
                  data-aos="zoom-y2"
                  data-aos-delay="300"
                >
                  <div className="flex gap-3 justify-center">
                    <a className="btn-cta shadow-lg" href="/register">Get Started</a>
                    <a className="btn-outline" href="#about">Learn more</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    {/* Description Section */}
    <section id="about" className="section-container py-16">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <h2 className="text-3xl font-bold text-primary mb-4">How GreenFund helps</h2>
          <p className="text-foreground/80">
            GreenFund empowers smallholder farmers with data-driven insights. Analyze soil health, reduce emissions, and plan climate-smart activities.
            Our AI tailors suggestions to your farm’s conditions, helping you grow sustainably and profitably.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card hover-elevate">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary">science</span>
              <h3 className="font-semibold">Soil Insights</h3>
            </div>
            <p className="text-sm text-foreground/70">Upload soil scans and get AI recommendations for crops and treatments.</p>
          </div>
          <div className="card hover-elevate">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-accent">insights</span>
              <h3 className="font-semibold">Emission Tracking</h3>
            </div>
            <p className="text-sm text-foreground/70">Track activities and monitor carbon footprint reductions over time.</p>
          </div>
          <div className="card hover-elevate">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary">emoji_events</span>
              <h3 className="font-semibold">Badges & Credits</h3>
            </div>
            <p className="text-sm text-foreground/70">Earn sustainability badges and showcase your climate action.</p>
          </div>
          <div className="card hover-elevate">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined text-primary">forum</span>
              <h3 className="font-semibold">Community</h3>
            </div>
            <p className="text-sm text-foreground/70">Join discussions and learn from other farmers and experts.</p>
          </div>
        </div>
      </div>
      </section>

      {/* Impact Stats */}
      <section className="bg-neutral">
        <div className="section-container py-16">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card text-center">
              <p className="text-4xl font-extrabold text-primary">1,200+</p>
              <p className="text-foreground/70">Farmers empowered</p>
            </div>
            <div className="card text-center">
              <p className="text-4xl font-extrabold text-accent">8,500+</p>
              <p className="text-foreground/70">Soil scans analyzed</p>
            </div>
            <div className="card text-center">
              <p className="text-4xl font-extrabold text-primary">12,300 kg</p>
              <p className="text-foreground/70">CO₂ reduced</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section className="relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="py-12 md:py-20">
            {/* Section header */}
            <div className="max-w-3xl mx-auto text-center pb-12 md:pb-20">
              <h2 className="h2 mb-4">How AI is revolutionizing farming</h2>
              <p className="text-xl text-gray-600">
                GreenFund leverages artificial intelligence to provide you with
                data-driven insights for soil analysis, emission tracking, and
                crop recommendations, helping you farm more sustainably and
                efficiently.
              </p>
            </div>

            {/* Items */}
            <div
              className="max-w-sm mx-auto grid gap-8 md:grid-cols-2 lg:grid-cols-3 items-start md:max-w-2xl lg:max-w-none"
            >
              {/* 1st item */}
              <div className="relative flex flex-col items-center p-6 bg-white rounded shadow-xl">
                <svg
                  className="w-16 h-16 p-1 -mt-1 mb-2"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g fill="none" fillRule="evenodd">
                    <rect
                      className="fill-current text-green-500"
                      width="64"
                      height="64"
                      rx="32"
                    />
                    <g strokeWidth="2">
                      <path
                        className="stroke-current text-green-100"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                      <path
                        className="stroke-current text-white"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                    </g>
                  </g>
                </svg>
                <h4 className="text-xl font-bold leading-snug tracking-tight mb-1">
                  Soil Analysis
                </h4>
                <p className="text-gray-600 text-center">
                  AI-powered soil analysis for optimal nutrient management.
                </p>
              </div>

              {/* 2nd item */}
              <div className="relative flex flex-col items-center p-6 bg-white rounded shadow-xl">
                <svg
                  className="w-16 h-16 p-1 -mt-1 mb-2"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g fill="none" fillRule="evenodd">
                    <rect
                      className="fill-current text-green-500"
                      width="64"
                      height="64"
                      rx="32"
                    />
                    <g strokeWidth="2">
                      <path
                        className="stroke-current text-green-100"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                      <path
                        className="stroke-current text-white"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                    </g>
                  </g>
                </svg>
                <h4 className="text-xl font-bold leading-snug tracking-tight mb-1">
                  Emission Tracking
                </h4>
                <p className="text-gray-600 text-center">
                  Track your carbon footprint and reduce your environmental
                  impact.
                </p>
              </div>

              {/* 3rd item */}
              <div className="relative flex flex-col items-center p-6 bg-white rounded shadow-xl">
                <svg
                  className="w-16 h-16 p-1 -mt-1 mb-2"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <g fill="none" fillRule="evenodd">
                    <rect
                      className="fill-current text-green-500"
                      width="64"
                      height="64"
                      rx="32"
                    />
                    <g strokeWidth="2">
                      <path
                        className="stroke-current text-green-100"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                      <path
                        className="stroke-current text-white"
                        d="M34.514 35.429L31.313 32.228 28.112 35.429a2 2 0 01-2.828 0 2 2 0 010-2.828l3.201-3.201-3.201-3.201a2 2 0 010-2.828 2 2 0 012.828 0l3.201 3.201 3.201-3.201a2 2 0 012.828 0 2 2 0 010 2.828l-3.201 3.201 3.201 3.201a2 2 0 010 2.828 2 2 0 01-2.828 0z"
                      />
                    </g>
                  </g>
                </svg>
                <h4 className="text-xl font-bold leading-snug tracking-tight mb-1">
                  Crop Recommendations
                </h4>
                <p className="text-gray-600 text-center">
                  Personalized crop recommendations for a bountiful harvest.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative bg-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="py-12 md:py-20">
            {/* Section header */}
            <div className="max-w-3xl mx-auto text-center pb-12 md:pb-16">
              <h2 className="h2 mb-4">From the Field</h2>
              <p className="text-xl text-gray-600">
                Hear what our users are saying about GreenFund.
              </p>
            </div>

            {/* Testimonials carousel */}
            <div
              className="max-w-sm mx-auto grid gap-8 lg:grid-cols-4 items-start lg:max-w-none"
            >
              {/* 1st testimonial */}
              <div className="flex flex-col h-full p-6 bg-white rounded shadow-xl">
                <img
                  className="w-16 h-16 rounded-full mb-4"
                  src="https://via.placeholder.com/150/0000FF/FFFFFF?text=JD"
                  alt="Testimonial 01"
                />
                <blockquote className="text-lg text-gray-600 grow">
                  “GreenFund has transformed our farming practices. We're now
                  more efficient and sustainable.”
                </blockquote>
                <div className="text-gray-700 font-medium mt-6 pt-5 border-t border-gray-200">
                  <cite className="text-gray-900 not-italic">John Doe</cite> -
                  <a className="text-green-600 hover:underline" href="#0">
                    Farmer
                  </a>
                </div>
              </div>

              {/* 2nd testimonial */}
              <div className="flex flex-col h-full p-6 bg-white rounded shadow-xl">
                <img
                  className="w-16 h-16 rounded-full mb-4"
                  src="https://via.placeholder.com/150/FF0000/FFFFFF?text=JS"
                  alt="Testimonial 02"
                />
                <blockquote className="text-lg text-gray-600 grow">
                  “A 30% reduction in water usage for our farm. The data is
                  incredible.”
                </blockquote>
                <div className="text-gray-700 font-medium mt-6 pt-5 border-t border-gray-200">
                  <cite className="text-gray-900 not-italic">Jane Smith</cite> -
                  <a className="text-green-600 hover:underline" href="#0">
                    Farmer
                  </a>
                </div>
              </div>

              {/* 3rd testimonial */}
              <div className="flex flex-col h-full p-6 bg-white rounded shadow-xl">
                <img
                  className="w-16 h-16 rounded-full mb-4"
                  src="https://via.placeholder.com/150/00FF00/FFFFFF?text=SG"
                  alt="Testimonial 03"
                />
                <blockquote className="text-lg text-gray-600 grow">
                  “The crop recommendation engine is spot on. My yields have
                  never been better.”
                </blockquote>
                <div className="text-gray-700 font-medium mt-6 pt-5 border-t border-gray-200">
                  <cite className="text-gray-900 not-italic"
                    >Samuel Green</cite
                  > -
                  <a className="text-green-600 hover:underline" href="#0"
                    >Agriculturalist</a
                  >
                </div>
              </div>

              {/* 4th testimonial */}
              <div className="flex flex-col h-full p-6 bg-white rounded shadow-xl">
                <img
                  className="w-16 h-16 rounded-full mb-4"
                  src="https://via.placeholder.com/150/FFFF00/000000?text=MG"
                  alt="Testimonial 04"
                />
                <blockquote className="text-lg text-gray-600 grow">
                  “Tracking our carbon footprint has been a game-changer for our
                  organic certification.”
                </blockquote>
                <div className="text-gray-700 font-medium mt-6 pt-5 border-t border-gray-200">
                  <cite className="text-gray-900 not-italic"
                    >Maria Garcia</cite
                  > -
                  <a className="text-green-600 hover:underline" href="#0"
                    >Organic Farmer</a
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200">
        <div className="mx-auto max-w-7xl px-6 py-10 grid md:grid-cols-3 gap-6 items-center">
          <div>
            <p className="font-semibold">Contact</p>
            <p className="text-sm text-foreground/70">contact@greenfund.com</p>
          </div>
          <div className="flex justify-center gap-4">
            <a href="#" className="hover:text-primary" aria-label="Twitter">
              <img src="/path/to/twitter-icon.svg" alt="Twitter" className="w-6 h-6" />
            </a>
            <a href="#" className="hover:text-primary" aria-label="LinkedIn">
              <img src="/path/to/linkedin-icon.svg" alt="LinkedIn" className="w-6 h-6" />
            </a>
            <a href="#" className="hover:text-primary" aria-label="Facebook">
              <img src="/path/to/facebook-icon.svg" alt="Facebook" className="w-6 h-6" />
            </a>
          </div>
          <div className="text-right md:text-right text-sm text-foreground/60">
            © {new Date().getFullYear()} GreenFund. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;