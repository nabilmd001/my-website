import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, Plus, Shield, Trash2, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BANGLADESH_DISTRICTS, formatBDT } from '../lib/commerce';
import { cancelCustomerOrder, fetchCustomerOrders } from '../services/firestoreService';
import type { Order } from '../types/domain';

function formatAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Please use Google Sign-In or enable Email/Password.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return 'Invalid email or password. Please verify your credentials.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completing authentication.';
  }
  return msg;
}

export const CustomerLoginPage: React.FC = () => {
  const { user, signInWithGoogle, signInWithEmail, sendResetEmail } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate('/account', { replace: true });
  }, [user, navigate]);

  const handleGoogle = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/account');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setLoading(true);
    try {
      if (resetMode) {
        await sendResetEmail(email);
        setStatusMsg('Password reset link sent to your email address.');
      } else {
        await signInWithEmail(email, password);
        navigate('/account');
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-4 py-14">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1">Customer Portal</p>
        <h1 className="font-display text-2xl font-bold text-[#10233F] mb-2">
          {resetMode ? 'Reset Password' : 'Customer Sign In'}
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          {resetMode
            ? 'Enter your account email to receive a password reset link.'
            : 'Access your saved delivery addresses, order history, and shipment tracking.'}
        </p>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full py-2.5 px-4 border border-slate-300 rounded-md text-sm font-semibold text-[#10233F] hover:bg-slate-50 transition-colors mb-5"
        >
          Continue with Google
        </button>

        <div className="relative flex py-2 items-center mb-5">
          <div className="flex-grow border-t border-slate-200" />
          <span className="flex-shrink mx-3 text-xs text-slate-400">or with email</span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
            />
          </div>

          {!resetMode && (
            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
              />
            </div>
          )}

          {errorMsg && <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">{errorMsg}</p>}
          {statusMsg && <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-2.5">{statusMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] disabled:opacity-50"
          >
            {loading ? 'Please wait...' : resetMode ? 'Send Reset Link' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              setResetMode((v) => !v);
              setErrorMsg(null);
              setStatusMsg(null);
            }}
            className="text-[#2563EB] hover:underline"
          >
            {resetMode ? 'Back to Sign In' : 'Forgot password?'}
          </button>
          <Link to="/register" className="font-semibold text-[#10233F] hover:text-[#2563EB]">
            Create Account →
          </Link>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 text-center">
          <Link to="/admin" className="text-xs font-medium text-[#2563EB] hover:underline">
            Open Dedicated Admin Panel →
          </Link>
        </div>
      </div>
    </div>
  );
};

export const CustomerRegisterPage: React.FC = () => {
  const { user, signInWithGoogle, registerWithEmail } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate('/account', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await registerWithEmail(name, email, password);
      navigate('/account');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[460px] mx-auto px-4 py-14">
      <div className="bg-white border border-slate-200 rounded-lg p-8">
        <p className="text-xs font-semibold text-[#2563EB] mb-1">New Customer</p>
        <h1 className="font-display text-2xl font-bold text-[#10233F] mb-2">
          Create Customer Account
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Register to save corporate shipping addresses and manage orders across Bangladesh.
        </p>

        <button
          type="button"
          onClick={async () => {
            setErrorMsg(null);
            try {
              await signInWithGoogle();
              navigate('/account');
            } catch (err) {
              setErrorMsg(formatAuthError(err));
            }
          }}
          className="w-full py-2.5 px-4 border border-slate-300 rounded-md text-sm font-semibold text-[#10233F] hover:bg-slate-50 mb-5"
        >
          Register with Google
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1">Full Name *</label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 mb-1">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
            />
          </div>
          <div>
            <label htmlFor="reg-pass" className="block text-xs font-medium text-slate-700 mb-1">Password *</label>
            <input
              id="reg-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
            />
          </div>

          {errorMsg && <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2.5">{errorMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB] disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-xs text-slate-600 mt-5 pt-4 border-t border-slate-100 text-center">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB]">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export const CustomerDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    userProfile,
    addresses,
    updateCustomerProfile,
    saveCustomerAddress,
    removeCustomerAddress,
    sendResetEmail,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<'profile' | 'addresses' | 'settings'>('profile');

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [defaultDistrict, setDefaultDistrict] = useState('Dhaka');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Address form
  const [addrLabel, setAddrLabel] = useState('Head Office');
  const [addrRecipient, setAddrRecipient] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrDistrict, setAddrDistrict] = useState('Dhaka');
  const [addrStreet, setAddrStreet] = useState('');

  useEffect(() => {
    if (authReady && !user) {
      navigate('/login', { replace: true });
    }
  }, [authReady, user, navigate]);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setPhone(userProfile.phone);
      setCompanyName(userProfile.companyName);
      setDefaultDistrict(userProfile.defaultDistrict || 'Dhaka');
      setDefaultAddress(userProfile.defaultAddress);
    }
  }, [userProfile]);

  useEffect(() => {
    if (!authReady || !user) return;
    fetchCustomerOrders(user.uid).then(setOrders).catch(() => setOrders([]));
  }, [authReady, user]);

  if (!authReady || !user) {
    return (
      <div className="max-w-[1040px] mx-auto px-4 py-14 text-sm text-slate-500">
        Loading customer dashboard...
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMsg(null);
    await updateCustomerProfile({
      uid: user.uid,
      displayName,
      email: user.email || '',
      phone,
      companyName,
      defaultDistrict,
      defaultAddress,
    });
    setSaveMsg('Profile updated.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCustomerAddress({
      label: addrLabel,
      recipientName: addrRecipient,
      phone: addrPhone,
      district: addrDistrict,
      streetAddress: addrStreet,
      isDefault: addresses.length === 0,
    });
    setAddrRecipient('');
    setAddrPhone('');
    setAddrStreet('');
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-1">Customer Account</p>
          <h1 className="font-display text-3xl font-bold text-[#10233F] tracking-tight">
            Welcome, {userProfile?.displayName || user.displayName || 'Customer'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="px-4 py-2 text-xs font-semibold bg-[#2563EB] text-white rounded-md hover:bg-blue-700 inline-flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Admin Panel</span>
            </Link>
          )}
          <Link
            to="/account/orders"
            className="px-4 py-2 text-xs font-semibold bg-[#10233F] text-white rounded-md hover:bg-[#2563EB] inline-flex items-center gap-1.5"
          >
            <Package className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Order History ({orders.length})</span>
          </Link>
          <button
            type="button"
            onClick={() => logout().then(() => navigate('/'))}
            className="px-4 py-2 text-xs font-semibold border border-slate-300 text-slate-700 rounded-md hover:border-[#10233F] inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 mb-6">
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'profile' ? 'border-[#2563EB] text-[#10233F]' : 'border-transparent text-slate-500'
          }`}
        >
          Profile Management
        </button>
        <button
          type="button"
          onClick={() => setTab('addresses')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'addresses' ? 'border-[#2563EB] text-[#10233F]' : 'border-transparent text-slate-500'
          }`}
        >
          Saved Addresses ({addresses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
            tab === 'settings' ? 'border-[#2563EB] text-[#10233F]' : 'border-transparent text-slate-500'
          }`}
        >
          Account Settings
        </button>
      </div>

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#10233F] flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <span>Personal & Corporate Information</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-company" className="block text-xs font-medium text-slate-700 mb-1">Company Name</label>
                <input
                  id="prof-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="prof-dist" className="block text-xs font-medium text-slate-700 mb-1">Default District</label>
                <select
                  id="prof-dist"
                  value={defaultDistrict}
                  onChange={(e) => setDefaultDistrict(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="prof-addr" className="block text-xs font-medium text-slate-700 mb-1">Default Street Address</label>
              <input
                id="prof-addr"
                type="text"
                value={defaultAddress}
                onChange={(e) => setDefaultAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            {saveMsg && <p className="text-xs text-emerald-700">{saveMsg}</p>}
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]"
            >
              Save Profile
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#10233F]">Recent Orders</h2>
              <Link to="/account/orders" className="text-xs font-semibold text-[#2563EB]">View All</Link>
            </div>
            {orders.length === 0 ? (
              <p className="text-sm text-slate-500">No orders placed yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {orders.slice(0, 4).map((o) => (
                  <li key={o.id} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#10233F]">{o.orderNumber}</p>
                      <p className="text-xs text-slate-500 capitalize">{o.orderStatus}</p>
                    </div>
                    <span className="font-mono font-semibold text-[#10233F] tabular-nums">
                      {formatBDT(o.totalAmount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {addresses.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-8 text-sm text-slate-500">
                No saved delivery addresses yet. Add one on the right for faster checkout.
              </div>
            ) : (
              addresses.map((addr) => (
                <div key={addr.id} className="bg-white border border-slate-200 rounded-lg p-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#2563EB] mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-sm text-[#10233F]">
                        {addr.label} · {addr.district}
                      </p>
                      <p className="text-sm text-slate-700">{addr.recipientName} ({addr.phone})</p>
                      <p className="text-xs text-slate-500 mt-0.5">{addr.streetAddress}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomerAddress(addr.id)}
                    aria-label={`Delete address ${addr.label}`}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddAddress} className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#10233F] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <span>Add New Address</span>
            </h2>
            <div>
              <label htmlFor="addr-label" className="block text-xs font-medium text-slate-700 mb-1">Label</label>
              <input id="addr-label" required value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="addr-rec" className="block text-xs font-medium text-slate-700 mb-1">Recipient Name</label>
              <input id="addr-rec" required value={addrRecipient} onChange={(e) => setAddrRecipient(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="addr-phone" className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
              <input id="addr-phone" required value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <div>
              <label htmlFor="addr-dist" className="block text-xs font-medium text-slate-700 mb-1">District</label>
              <select id="addr-dist" value={addrDistrict} onChange={(e) => setAddrDistrict(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white">
                {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="addr-street" className="block text-xs font-medium text-slate-700 mb-1">Street Address</label>
              <input id="addr-street" required value={addrStreet} onChange={(e) => setAddrStreet(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md" />
            </div>
            <button type="submit" className="w-full py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md hover:bg-[#2563EB]">
              Save Address
            </button>
          </form>
        </div>
      )}

      {tab === 'settings' && (
        <div className="max-w-xl bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#10233F]">Account Security</h2>
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-medium text-[#10233F]">{user.email}</span>.
          </p>
          <p className="text-xs text-slate-500">
            Email verification status: {user.emailVerified ? 'Verified' : 'Unverified'}
          </p>
          {user.email && (
            <button
              type="button"
              onClick={async () => {
                await sendResetEmail(user.email!);
                setSaveMsg('Password reset email dispatched.');
              }}
              className="px-4 py-2 border border-slate-300 text-xs font-semibold text-[#10233F] rounded-md hover:border-[#10233F]"
            >
              Send Password Reset Email
            </button>
          )}
          {saveMsg && <p className="text-xs text-emerald-700">{saveMsg}</p>}
        </div>
      )}
    </div>
  );
};

export const OrderHistoryPage: React.FC = () => {
  const { user, authReady } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async (uid: string) => {
    setLoading(true);
    try {
      const list = await fetchCustomerOrders(uid);
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && !user) {
      navigate('/login', { replace: true });
      return;
    }
    if (authReady && user) {
      void loadOrders(user.uid);
    }
  }, [authReady, user, navigate]);

  const handleCancel = async (order: Order) => {
    await cancelCustomerOrder(order);
    if (user) await loadOrders(user.uid);
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10">
      <div className="border-b border-slate-200 pb-5 mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-[#2563EB] mb-1">Customer Portal</p>
          <h1 className="font-display text-3xl font-bold text-[#10233F]">Order History</h1>
        </div>
        <Link to="/account" className="text-sm font-medium text-[#2563EB]">← Back to Dashboard</Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
          <p className="text-sm text-slate-600 mb-4">You have not placed any cloud-synced orders yet.</p>
          <Link to="/products" className="px-5 py-2.5 bg-[#10233F] text-white text-sm font-semibold rounded-md">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white border border-slate-200 rounded-lg p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <p className="font-mono text-base font-bold text-[#10233F]">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString('en-BD')} · {order.district} · {order.paymentMethod.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-mono text-base font-bold text-[#10233F] tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </p>
                    <p className="text-xs text-slate-600 capitalize">
                      Order: {order.orderStatus} · Payment: {order.paymentStatus.replace(/_/g, ' ')}
                    </p>
                  </div>
                  {order.orderStatus === 'pending' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order)}
                      className="px-3 py-1.5 text-xs font-medium text-red-700 border border-red-200 rounded hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
              <ul className="space-y-1 text-sm text-slate-700">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex justify-between">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="font-mono tabular-nums">{formatBDT(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
