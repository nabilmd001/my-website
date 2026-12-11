import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DIRECTOR_PORTRAIT_IMAGE, FOUNDER_PORTRAIT_IMAGE } from '../data/seedCatalog';

export const AboutPage: React.FC = () => {
  const { cms } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 space-y-14">
      <section className="bg-white border border-slate-200 rounded-lg p-8 lg:p-12">
        <p className="text-xs font-semibold text-[#2563EB] mb-2">About GENIUS IT SOLUTIONS</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10233F] tracking-tight headline-balance max-w-3xl mb-5">
          {cms.about.headline}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl mb-8">
          {cms.about.overview}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-slate-200">
          <div className="bg-[#F7F9FC] border border-slate-200 rounded-md p-6">
            <h2 className="font-display text-lg font-bold text-[#10233F] mb-2">Our Mission</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{cms.about.mission}</p>
          </div>
          <div className="bg-[#F7F9FC] border border-slate-200 rounded-md p-6">
            <h2 className="font-display text-lg font-bold text-[#10233F] mb-2">Our Vision</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{cms.about.vision}</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cms.trustIndicators.map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-lg p-6">
            <p className="font-display text-2xl font-bold text-[#10233F] tabular-nums">{stat.value}</p>
            <p className="text-xs text-slate-600 mt-1">{stat.label}</p>
          </div>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-lg p-8 lg:p-10">
        <h2 className="font-display text-2xl font-bold text-[#10233F] mb-6">Why Organizations Partner With Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cms.whyChooseUs.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-display text-base font-semibold text-[#10233F] mb-1">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const SolutionsPage: React.FC = () => {
  const { services } = useStore();
  const solutions = services.filter((s) => s.category === 'solution');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Enterprise Architecture</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          IT Solutions
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Turnkey corporate networking, physical IP surveillance, and unified VoIP infrastructure engineered for offices, factories, and multi-branch enterprises in Bangladesh.
        </p>
      </div>

      <div className="space-y-6">
        {solutions.map((item, idx) => (
          <article key={item.id} className="bg-white border border-slate-200 rounded-lg p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-[#2563EB] mb-2">
                {String(idx + 1).padStart(2, '0')} · Enterprise Solution
              </p>
              <h2 className="font-display text-xl font-bold text-[#10233F] mb-3">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{item.description}</p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#10233F]"
              >
                <span>Request Site Survey</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-5 bg-[#F7F9FC] border border-slate-200 rounded-md p-5">
              <h3 className="text-xs font-semibold text-[#10233F] uppercase tracking-wider mb-3">
                Key Deliverables
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {item.deliverables.map((del) => (
                  <li key={del} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{del}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const ServicesPage: React.FC = () => {
  const { services } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Technical Operations</p>
          <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
            Managed IT & Technical Services
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Installation, rack commissioning, SLA Annual Maintenance Contracts (AMC), and disaster recovery operations across Dhaka, Chattogram, and Gazipur.
          </p>
        </div>
        <Link
          to="/contact"
          className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] whitespace-nowrap shrink-0"
        >
          Book Technical Engineer
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((srv, idx) => (
          <article key={srv.id} className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs text-slate-400 mb-2">
                {String(idx + 1).padStart(2, '0')} · {srv.category === 'solution' ? 'Infrastructure' : 'Managed Service'}
              </p>
              <h2 className="font-display text-lg font-bold text-[#10233F] mb-2">{srv.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{srv.description}</p>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 pt-4 border-t border-slate-100">
              {srv.deliverables.map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
};

export const ProjectsPage: React.FC = () => {
  const { projects } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Case Studies</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Projects & Enterprise Portfolio
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Selected network backbone, CCTV surveillance, and IP telephony deployments executed by GENIUS IT SOLUTIONS.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <article key={proj.id} className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <span>{proj.sector}</span>
                <span aria-hidden="true">·</span>
                <span>{proj.location}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{proj.completedYear}</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#10233F] mb-2">{proj.title}</h2>
              <p className="text-xs font-medium text-slate-500 mb-3">Client: {proj.clientName}</p>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">{proj.summary}</p>
            </div>
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">Verified Outcome</p>
              <p className="text-sm font-semibold text-[#10233F] mt-0.5">{proj.outcomeMetric}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const TeamPage: React.FC = () => {
  const { cms } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Leadership & Engineering</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">Our Team</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Meet the executives, certified network architects, and surveillance specialists powering GENIUS IT SOLUTIONS.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cms.team.map((member) => (
          <article key={member.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="aspect-[3/4] bg-[#F7F9FC] border-b border-slate-200 flex items-center justify-center overflow-hidden">
              {member.photoUrl ? (
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-[#10233F]">
                  {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </span>
              )}
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <p className="text-xs text-[#2563EB] font-medium mb-1">{member.department}</p>
              <h2 className="font-display text-base font-bold text-[#10233F]">{member.name}</h2>
              <p className="text-xs text-slate-500 mb-3">{member.designation}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{member.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const LeadershipMessagePage: React.FC<{ role: 'founder' | 'director' }> = ({ role }) => {
  const { cms } = useStore();
  const data = role === 'founder' ? cms.founderMessage : cms.directorMessage;
  const fallbackPhoto = role === 'founder' ? FOUNDER_PORTRAIT_IMAGE : DIRECTOR_PORTRAIT_IMAGE;
  const label = role === 'founder' ? 'Founder Message' : 'Director Message';

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-8 lg:p-12">
        <p className="text-xs font-semibold text-[#2563EB] mb-2">{label}</p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#10233F] tracking-tight headline-balance mb-8">
          “{data.headline}”
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="md:col-span-5">
            <img
              src={data.photoUrl || fallbackPhoto}
              alt={data.name}
              referrerPolicy="no-referrer"
              onError={(e) => {
                if (e.currentTarget.src !== window.location.origin + fallbackPhoto) {
                  e.currentTarget.src = fallbackPhoto;
                }
              }}
              className="w-full aspect-[3/4] rounded-lg object-cover object-top border border-slate-200"
            />
            <div className="mt-4">
              <p className="font-display text-lg font-bold text-[#10233F]">{data.name}</p>
              <p className="text-xs text-slate-600 mt-0.5">{data.designation}</p>
            </div>
          </div>
          <div className="md:col-span-7 space-y-5">
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed whitespace-pre-line">
              {data.message}
            </p>
            <div className="pt-6 border-t border-slate-200">
              <p className="text-base font-semibold text-[#10233F]">{data.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{data.signatureTitle}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
