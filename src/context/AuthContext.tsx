import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, BOOTSTRAP_SUPER_ADMIN_EMAIL, googleProvider } from '../lib/firebase';
import {
  deleteUserAddress,
  fetchAdminRecord,
  fetchUserAddresses,
  fetchUserProfile,
  saveUserAddress,
  upsertUserProfile,
} from '../services/firestoreService';
import type { AdminRole, UserAddress, UserProfile } from '../types/domain';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  adminRole: AdminRole | null;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  addresses: UserAddress[];
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshAccountData: () => Promise<void>;
  updateCustomerProfile: (profile: UserProfile) => Promise<void>;
  saveCustomerAddress: (addr: Omit<UserAddress, 'id' | 'userId'> & { id?: string }) => Promise<void>;
  removeCustomerAddress: (addressId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);

  const loadAccountData = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setAdminRole(null);
      setUserProfile(null);
      setAddresses([]);
      return;
    }

    const normalizedEmail = (currentUser.email || '').trim().toLowerCase();

    // Check bootstrapped super admin or admins/{uid} record
    if (normalizedEmail === BOOTSTRAP_SUPER_ADMIN_EMAIL.toLowerCase() && currentUser.emailVerified) {
      setAdminRole('super_admin');
    } else if (currentUser.emailVerified) {
      try {
        const rec = await fetchAdminRecord(currentUser.uid);
        setAdminRole(rec && rec.active ? rec.role : null);
      } catch {
        setAdminRole(null);
      }
    } else {
      setAdminRole(null);
    }

    try {
      const [profile, addrList] = await Promise.all([
        fetchUserProfile(currentUser.uid),
        fetchUserAddresses(currentUser.uid),
      ]);
      if (profile) {
        setUserProfile(profile);
      } else {
        const fallbackProfile: UserProfile = {
          uid: currentUser.uid,
          displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Customer',
          email: currentUser.email || '',
          phone: '',
          companyName: '',
          defaultDistrict: 'Dhaka',
          defaultAddress: '',
        };
        if (currentUser.emailVerified) {
          await upsertUserProfile(fallbackProfile);
        }
        setUserProfile(fallbackProfile);
      }
      setAddresses(addrList);
    } catch {
      // Errors are logged inside handleFirestoreError; keep UI resilient
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await loadAccountData(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, [loadAccountData]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
    await sendEmailVerification(cred.user).catch(() => undefined);
  };

  const sendResetEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('No active user session.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshAccountData = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      setUser({ ...auth.currentUser } as User);
    }
    await loadAccountData(auth.currentUser);
  };

  const updateCustomerProfile = async (profile: UserProfile) => {
    await upsertUserProfile(profile);
    setUserProfile(profile);
  };

  const saveCustomerAddress = async (addr: Omit<UserAddress, 'id' | 'userId'> & { id?: string }) => {
    if (!user) throw new Error('Please sign in first.');
    await saveUserAddress(user.uid, addr);
    const updated = await fetchUserAddresses(user.uid);
    setAddresses(updated);
  };

  const removeCustomerAddress = async (addressId: string) => {
    if (!user) throw new Error('Please sign in first.');
    await deleteUserAddress(user.uid, addressId);
    setAddresses((prev) => prev.filter((a) => a.id !== addressId));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        adminRole,
        isAdmin: adminRole !== null,
        userProfile,
        addresses,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendResetEmail,
        logout,
        resendVerificationEmail,
        refreshAccountData,
        updateCustomerProfile,
        saveCustomerAddress,
        removeCustomerAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
