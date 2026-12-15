import { initializeApp } from 'firebase/app';
import { getAnalytics, logEvent as _logEvent } from 'firebase/analytics';
import config from '@/config';
import {
  IFirebaseLogEventName,
  IFirebaseLogEventParams,
} from '@/types/firebase';
import { useUserStore } from '@/stores/userStore';
import { getPerformance } from 'firebase/performance';

export const initializeFirebase = () => {
  const app = initializeApp(
    window.location.hostname.includes('nextjscore')
      ? config.FIREBASE
      : config.FIREBASE_DEV,
  );
  getAnalytics(app);
  getPerformance(app);
};

export function logEvent<T extends IFirebaseLogEventName>(
  eventName: T,
  eventParams?: IFirebaseLogEventParams<T>,
) {
  const user = useUserStore.getState().user;
  const analytics = getAnalytics();

  _logEvent(
    analytics,
    eventName as string,
    user
      ? { ...eventParams, username: user.fullName, email: user.email }
      : eventParams,
  );
}
