import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { cms } = useStore();

  return (
    <footer className="bg-[#10233F] text-slate-300 border-t border-slate-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-lg font-bold text-white tracking-tight mb-3">
            {cms.general.companyName}
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            {cms.general.tagline}. Delivering genuine hardware and turnkey IT systems across Bangladesh.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            {cms.general.officeAddress}
          </p>
          <p className="text-xs text-slate-400 mt-2">
            {cms.general.supportPhone} · {cms.general.supportEmail}
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
            Products & Solutions
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/products" className="hover:text-white transition-colors">All Hardware Products</Link></li>
            <li><Link to="/categories" className="hover:text-white transition-colors">Product Categories</Link></li>
            <li><Link to="/solutions" className="hover:text-white transition-colors">IT Solutions</Link></li>
            <li><Link to="/services" className="hover:text-white transition-colors">Technical Services</Link></li>
            <li><Link to="/projects" className="hover:text-white transition-colors">Projects & Portfolio</Link></li>
            <li><Link to="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
            Corporate & Leadership
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/team" className="hover:text-white transition-colors">Our Team</Link></li>
            <li><Link to="/founder-message" className="hover:text-white transition-colors">Founder Message</Link></li>
            <li><Link to="/director-message" className="hover:text-white transition-colors">Director Message</Link></li>
            <li><Link to="/blog" className="hover:text-white transition-colors">Engineering Blog</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">
            Policies & Customer Portal
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/account" className="hover:text-white transition-colors">Customer Dashboard</Link></li>
            <li><Link to="/account/orders" className="hover:text-white transition-colors">Order History</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            <li><Link to="/return-policy" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
            <li><Link to="/warranty-policy" className="hover:text-white transition-colors">Warranty Policy</Link></li>
            <li><Link to="/admin" className="text-slate-300 hover:text-white transition-colors font-medium">Admin Panel</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} {cms.general.companyName}. All rights reserved. Dhaka, Bangladesh.</p>
          <div className="flex items-center gap-5">
            <span>Currency: BDT (৳)</span>
            <span>Timezone: Asia/Dhaka</span>
            <a href={cms.general.socialLinks.facebook} target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a>
            <a href={cms.general.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
