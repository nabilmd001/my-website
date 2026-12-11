import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitFirestoreContactInquiry } from '../services/firestoreService';

export const BlogPage: React.FC = () => {
  const { blogs } = useStore();

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Technical Insights</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Engineering Blog
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Practical architecture guides on enterprise Wi-Fi 6, IP surveillance storage sizing, and UPS rack resilience from our engineering team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {blogs.map((post) => (
          <article key={post.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            {post.coverImage && (
              <Link to={`/blog/${post.slug}`} className="aspect-[4/3] bg-[#F7F9FC] border-b border-slate-200 overflow-hidden block">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </Link>
            )}
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>
              <Link
                to={`/blog/${post.slug}`}
                className="font-display text-lg font-bold text-[#10233F] hover:text-[#2563EB] mb-2"
              >
                {post.title}
              </Link>
              <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">{post.excerpt}</p>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>By {post.authorName}</span>
                <Link to={`/blog/${post.slug}`} className="font-semibold text-[#2563EB] hover:text-[#10233F]">
                  Read Article →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export const BlogDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { blogs } = useStore();
  const post = blogs.find((b) => b.slug === slug || b.id === slug);

  if (!post) {
    return (
      <div className="max-w-[820px] mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#10233F] mb-3">Article Not Found</h1>
        <Link to="/blog" className="text-sm font-semibold text-[#2563EB]">← Back to Blog</Link>
      </div>
    );
  }

  return (
    <article className="max-w-[820px] mx-auto px-4 sm:px-6 py-12">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#10233F] mb-6">
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Back to Blog</span>
      </Link>

      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>{post.authorName}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight headline-balance mb-6">
          {post.title}
        </h1>

        {post.coverImage && (
          <div className="aspect-[16/9] rounded-lg overflow-hidden border border-slate-200 mb-8">
            <img
              src={post.coverImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="text-base text-slate-700 leading-relaxed whitespace-pre-line space-y-4">
          {post.content}
        </div>
      </div>
    </article>
  );
};

export const FaqPage: React.FC = () => {
  const { cms } = useStore();
  const [openId, setOpenId] = useState<string>(cms.faqs[0]?.id || '');

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Support Knowledge Base</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {cms.faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id} className="bg-white border border-slate-200 rounded-lg">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? '' : faq.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-xs text-[#2563EB] font-medium block mb-0.5">{faq.category}</span>
                  <span className="font-display text-base font-semibold text-[#10233F]">
                    {faq.question}
                  </span>
                </div>
                <span className="font-mono text-lg text-slate-400 shrink-0">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { cms } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 5) {
      setErrorMsg('Please provide your name, a valid email address, and project/inquiry details.');
      return;
    }

    setSubmitting(true);
    try {
      await submitFirestoreContactInquiry({ name, email, phone, company, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12">
      <div className="border-b border-slate-200 pb-6 mb-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Corporate Desk</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">Contact Us</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-2xl">
          Reach our Banani headquarters for B2B hardware quotations, on-site network surveys, CCTV installation, or customer order assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-lg font-bold text-[#10233F]">Dhaka Headquarters</h2>
          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#10233F]">Office Address</p>
                <p className="text-slate-600">{cms.general.officeAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#10233F]">Phone & Hotline</p>
                <p className="font-mono text-slate-600">{cms.general.supportPhone}</p>
                <p className="font-mono text-slate-600">{cms.general.hotline}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[#10233F]">Email</p>
                <p className="text-slate-600">{cms.general.supportEmail}</p>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
            <p className="font-semibold text-[#10233F] mb-1">Business Hours</p>
            <p>{cms.general.businessHours}</p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#10233F] mb-4">
            Send an Inquiry or Request Quotation
          </h2>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-md p-6">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm mb-1">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Inquiry Submitted</span>
              </div>
              <p className="text-sm text-emerald-700 mb-4">
                Thank you for contacting GENIUS IT SOLUTIONS. Our sales engineering team will respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-[#10233F] underline"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cnt-name" className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
                  <input
                    id="cnt-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-email" className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                  <input
                    id="cnt-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cnt-phone" className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                  <input
                    id="cnt-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="cnt-company" className="block text-xs font-medium text-slate-700 mb-1">Company / Organization</label>
                  <input
                    id="cnt-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cnt-subject" className="block text-xs font-medium text-slate-700 mb-1">Subject *</label>
                <input
                  id="cnt-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Office Wi-Fi 6 & Switch Quote for 40 Users"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="cnt-msg" className="block text-xs font-medium text-slate-700 mb-1">Project or Inquiry Details *</label>
                <textarea
                  id="cnt-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                />
              </div>

              {errorMsg && <p role="alert" className="text-xs text-red-700">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{
  type: 'privacy' | 'terms' | 'return' | 'warranty';
}> = ({ type }) => {
  const { cms } = useStore();
  const map = {
    privacy: { title: 'Privacy Policy', body: cms.policies.privacyPolicy },
    terms: { title: 'Terms & Conditions', body: cms.policies.termsConditions },
    return: { title: 'Return & Refund Policy', body: cms.policies.returnRefundPolicy },
    warranty: { title: 'Warranty Policy', body: cms.policies.warrantyPolicy },
  };
  const docItem = map[type];

  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-slate-200 rounded-lg p-8 lg:p-10">
        <p className="text-xs font-semibold text-[#2563EB] mb-1.5">Corporate Governance & Policies</p>
        <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight mb-6">
          {docItem.title}
        </h1>
        <p className="text-base text-slate-700 leading-relaxed whitespace-pre-line">
          {docItem.body}
        </p>
      </div>
    </div>
  );
};
