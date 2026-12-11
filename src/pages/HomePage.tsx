import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Quote } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { HeroBannerSlider } from '../components/HeroBannerSlider';
import { useStore } from '../context/StoreContext';
import {
  DIRECTOR_PORTRAIT_IMAGE,
  FOUNDER_PORTRAIT_IMAGE,
} from '../data/seedCatalog';

export const HomePage: React.FC = () => {
  const { categories, products, services, projects, testimonials, cms } = useStore();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <div>
      {/* B. Hero Section (1920 × 768 px Multi-Banner Slider & C. Trust Indicators) */}
      <HeroBannerSlider hero={cms.hero} trustIndicators={cms.trustIndicators} />

      {/* D. Product Categories */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Hardware Catalog</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
              Product Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="text-sm font-medium text-[#2563EB] hover:text-[#10233F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="group bg-white border border-slate-200 rounded-lg p-5 hover:border-[#2563EB] transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs text-slate-400 mb-2 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="font-display text-base font-semibold text-[#10233F] group-hover:text-[#2563EB] transition-colors mb-1.5">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-[#2563EB] inline-flex items-center gap-1">
                <span>Browse Hardware</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* E. Featured Products */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Direct Procurement</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
                Featured Enterprise Hardware
              </h2>
            </div>
            <Link
              to="/products"
              className="text-sm font-medium text-[#2563EB] hover:text-[#10233F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Shop Full Catalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* F. About GENIUS IT SOLUTIONS & H. Why Choose Us */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#2563EB] mb-2">About GENIUS IT SOLUTIONS</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight headline-balance mb-4">
              {cms.about.headline}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
              {cms.about.overview}
            </p>
            <div className="space-y-3 text-sm text-slate-700 border-t border-slate-200 pt-5 mb-6">
              <p>
                <strong className="text-[#10233F]">Mission:</strong> {cms.about.mission}
              </p>
              <p>
                <strong className="text-[#10233F]">Headquarters:</strong> {cms.about.headquarters} · Est. {cms.about.foundedYear}
              </p>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#10233F] hover:text-[#2563EB] transition-colors"
            >
              <span>Read Company Profile</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cms.whyChooseUs.map((item, index) => (
              <div key={item.title} className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-semibold text-[#2563EB]">
                    0{index + 1}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#10233F]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-base font-semibold text-[#10233F] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. IT Services & Solutions */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Engineering & Deployment</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
                IT Solutions & Technical Services
              </h2>
            </div>
            <Link
              to="/services"
              className="text-sm font-medium text-[#2563EB] hover:text-[#10233F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>All Technical Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {services.slice(0, 5).map((srv, idx) => (
              <div key={srv.id} className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#10233F]">
                      {srv.title}
                    </h3>
                  </div>
                </div>
                <p className="lg:col-span-5 text-sm text-slate-600">{srv.summary}</p>
                <div className="lg:col-span-2 lg:text-right">
                  <Link
                    to={srv.category === 'solution' ? '/solutions' : '/services'}
                    className="text-xs font-semibold text-[#2563EB] hover:text-[#10233F]"
                  >
                    Learn More →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* I. Featured Projects */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Proven Delivery</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
              Featured Enterprise Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="text-sm font-medium text-[#2563EB] hover:text-[#10233F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>Explore Portfolio</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {featuredProjects.map((proj) => (
            <article key={proj.id} className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span>{proj.sector}</span>
                  <span aria-hidden="true">·</span>
                  <span>{proj.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{proj.completedYear}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-[#10233F] mb-2">
                  {proj.title}
                </h3>
                <p className="text-xs font-medium text-slate-500 mb-3">Client: {proj.clientName}</p>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">{proj.summary}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500">Measured Outcome</p>
                <p className="text-sm font-semibold text-[#10233F] mt-0.5">{proj.outcomeMetric}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* J. Founder Message & K. Director Message */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Executive Leadership</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10233F] tracking-tight">
                Messages from Our Leadership
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
                Direct accountability from our founding leadership across every enterprise deployment, hardware warranty, and managed SLA in Bangladesh.
              </p>
            </div>
            <Link
              to="/team"
              className="text-sm font-medium text-[#2563EB] hover:text-[#10233F] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Meet Executive Team</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-8">
            {/* Founder */}
            <article className="bg-[#F7F9FC] border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-4 bg-[#10233F] p-5 sm:p-7 flex items-center justify-center">
                <div className="w-full max-w-[320px] aspect-[3/4] rounded-lg overflow-hidden bg-slate-900 ring-1 ring-white/20">
                  <img
                    src={cms.founderMessage.photoUrl || FOUNDER_PORTRAIT_IMAGE}
                    alt={cms.founderMessage.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + FOUNDER_PORTRAIT_IMAGE) {
                        e.currentTarget.src = FOUNDER_PORTRAIT_IMAGE;
                      }
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-8 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#2563EB] mb-1.5">
                    {cms.founderMessage.designation}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
                    {cms.founderMessage.name}
                  </h3>

                  <p className="font-display text-xl sm:text-2xl font-semibold text-[#10233F] leading-snug headline-balance mt-6 mb-5">
                    “{cms.founderMessage.headline}”
                  </p>
                  <p className="text-base text-slate-700 leading-relaxed">
                    {cms.founderMessage.message}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#10233F]">{cms.founderMessage.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{cms.founderMessage.signatureTitle}</p>
                  </div>
                  <Link
                    to="/founder-message"
                    className="px-5 py-2.5 text-sm font-semibold bg-[#10233F] text-white rounded-md hover:bg-[#2563EB] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Read Full Founder Message</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Director */}
            <article className="bg-[#F7F9FC] border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-4 lg:order-2 bg-[#10233F] p-5 sm:p-7 flex items-center justify-center">
                <div className="w-full max-w-[320px] aspect-[3/4] rounded-lg overflow-hidden bg-slate-900 ring-1 ring-white/20">
                  <img
                    src={cms.directorMessage.photoUrl || DIRECTOR_PORTRAIT_IMAGE}
                    alt={cms.directorMessage.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== window.location.origin + DIRECTOR_PORTRAIT_IMAGE) {
                        e.currentTarget.src = DIRECTOR_PORTRAIT_IMAGE;
                      }
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-8 lg:order-1 p-8 sm:p-10 lg:p-12 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#2563EB] mb-1.5">
                    {cms.directorMessage.designation}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
                    {cms.directorMessage.name}
                  </h3>

                  <p className="font-display text-xl sm:text-2xl font-semibold text-[#10233F] leading-snug headline-balance mt-6 mb-5">
                    “{cms.directorMessage.headline}”
                  </p>
                  <p className="text-base text-slate-700 leading-relaxed">
                    {cms.directorMessage.message}
                  </p>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#10233F]">{cms.directorMessage.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{cms.directorMessage.signatureTitle}</p>
                  </div>
                  <Link
                    to="/director-message"
                    className="px-5 py-2.5 text-sm font-semibold bg-[#10233F] text-white rounded-md hover:bg-[#2563EB] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Read Full Director Message</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* L. Testimonials */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Client Validation</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
            Trusted by IT Teams Across Bangladesh
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.slice(0, 3).map((t) => (
            <blockquote key={t.id} className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <Quote className="w-5 h-5 text-[#2563EB] mb-3" aria-hidden="true" />
                <p className="text-sm text-slate-700 leading-relaxed mb-5">“{t.quote}”</p>
              </div>
              <footer className="pt-4 border-t border-slate-100">
                <p className="text-sm font-semibold text-[#10233F]">{t.clientName}</p>
                <p className="text-xs text-slate-500">
                  {t.role} · {t.organization}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* M. Contact CTA */}
      <section className="bg-[#10233F] text-white">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight headline-balance mb-2">
              Need an Enterprise Hardware Quote or On-Site Infrastructure Audit?
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Speak directly with our Banani engineering and corporate procurement desk for custom BDT quotations, bulk switches, CCTV rollouts, or AMC support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="px-6 py-3 text-sm font-semibold bg-[#2563EB] text-white rounded-md hover:bg-blue-500 transition-colors whitespace-nowrap"
            >
              Request Consultation
            </Link>
            <Link
              to="/products"
              className="px-6 py-3 text-sm font-semibold bg-white text-[#10233F] rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              Browse Hardware
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
