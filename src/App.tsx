import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { AdminPanel } from './components/AdminPanel';
import { ClientStatusView } from './components/ClientStatusView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PinKeypadModal } from './components/PinKeypadModal';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import {
  DEFAULT_PIN,
  hashPin,
  isValidAvailabilityState,
  isValidPinHash,
  loadLocalPinHash,
  loadLocalStatus,
  saveLocalPinHash,
  saveLocalStatus,
  verifyPinAgainstHash,
  type AvailabilityState,
} from './utils/availability';

const ADMIN_EMAIL = 'lucquixada@gmail.com';

function AvailabilityApp() {
  const [status, setStatus] = useState<AvailabilityState>(() =>
    typeof window !== 'undefined' ? loadLocalStatus(window.localStorage) : 'available',
  );
  const [pinHash, setPinHash] = useState<string>('');
  const [viewMode, setViewMode] = useState<'client' | 'admin'>('client');
  const [pinModalOpen, setPinModalOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [isSavingStatus, setIsSavingStatus] = useState(false);

  // Initialize local PIN hash fallback
  useEffect(() => {
    let active = true;
    void loadLocalPinHash(window.localStorage).then((loadedHash) => {
      if (active) {
        setPinHash(loadedHash);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to public real-time availability status in Firestore
  useEffect(() => {
    const statusRef = doc(db, 'availability', 'current');
    const unsubscribe = onSnapshot(
      statusRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        const nextState = snapshot.data()?.state;
        if (isValidAvailabilityState(nextState)) {
          setStatus(nextState);
          saveLocalStatus(nextState, window.localStorage);
        }
      },
      (error) => {
        if (error.code === 'permission-denied') {
          handleFirestoreError(error, OperationType.GET, 'availability/current');
        }
      },
    );
    return unsubscribe;
  }, []);

  // Track Firebase Auth readiness and admin verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Sync admin config and seed initial cloud documents once verified admin is signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setIsCloudAdmin(false);
      return;
    }

    let cancelled = false;

    const verifyAndSyncAdmin = async () => {
      let authorized = user.email === ADMIN_EMAIL;
      if (!authorized) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          authorized = adminDoc.exists();
        } catch {
          authorized = false;
        }
      }

      if (cancelled) return;
      setIsCloudAdmin(authorized);
      if (!authorized) return;

      try {
        const configSnap = await getDoc(doc(db, 'admin_config', 'settings'));
        if (cancelled) return;
        if (configSnap.exists()) {
          const cloudPinHash = configSnap.data()?.pinHash;
          if (isValidPinHash(cloudPinHash)) {
            setPinHash(cloudPinHash);
            saveLocalPinHash(cloudPinHash, window.localStorage);
          }
        } else {
          const fallbackHash = await loadLocalPinHash(window.localStorage);
          await setDoc(doc(db, 'admin_config', 'settings'), {
            pinHash: fallbackHash,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'admin_config/settings');
      }

      try {
        const statusSnap = await getDoc(doc(db, 'availability', 'current'));
        if (!cancelled && !statusSnap.exists()) {
          const localStatus = loadLocalStatus(window.localStorage);
          await setDoc(doc(db, 'availability', 'current'), {
            state: localStatus,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'availability/current');
      }
    };

    void verifyAndSyncAdmin();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleVerifyPin = useCallback(
    async (candidatePin: string): Promise<boolean> => {
      const effectiveHash = pinHash || (await hashPin(DEFAULT_PIN));
      return verifyPinAgainstHash(candidatePin, effectiveHash);
    },
    [pinHash],
  );

  const handleChangeStatus = useCallback(
    async (nextState: AvailabilityState) => {
      setStatus(nextState);
      saveLocalStatus(nextState, window.localStorage);

      if (!isCloudAdmin) return;

      setIsSavingStatus(true);
      try {
        await setDoc(doc(db, 'availability', 'current'), {
          state: nextState,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'availability/current');
      } finally {
        setIsSavingStatus(false);
      }
    },
    [isCloudAdmin],
  );

  const handleSavePin = useCallback(
    async (nextPin: string) => {
      const nextHash = await hashPin(nextPin);
      setPinHash(nextHash);
      saveLocalPinHash(nextHash, window.localStorage);

      if (!isCloudAdmin) return;

      try {
        await setDoc(doc(db, 'admin_config', 'settings'), {
          pinHash: nextHash,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'admin_config/settings');
      }
    },
    [isCloudAdmin],
  );

  const handleConnectCloud = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const handleDisconnectCloud = useCallback(async () => {
    await signOut(auth);
  }, []);

  if (viewMode === 'admin') {
    return (
      <AdminPanel
        status={status}
        onChangeStatus={handleChangeStatus}
        onSavePin={handleSavePin}
        onBackToClient={() => setViewMode('client')}
        cloudUserEmail={user?.email ?? null}
        isCloudAdmin={isCloudAdmin}
        isSavingStatus={isSavingStatus}
        onConnectCloud={handleConnectCloud}
        onDisconnectCloud={handleDisconnectCloud}
      />
    );
  }

  return (
    <>
      <ClientStatusView
        status={status}
        onOpenAdminPrompt={() => setPinModalOpen(true)}
      />
      <PinKeypadModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onVerifyPin={handleVerifyPin}
        onSuccess={() => {
          setPinModalOpen(false);
          setViewMode('admin');
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AvailabilityApp />
    </ErrorBoundary>
  );
}
