import { initializeApp, getApps, getApp } from 'firebase/app';

const firebaseConfig = {
  appId: '1:587036331214:android:0481e492e40a7a2401949f',
  apiKey: 'AIzaSyBeo8a2Sle1Uup8AXA4lx-jyIMonqmfbTs',
  projectId: 'revi-pos',
  storageBucket: 'revi-pos.firebasestorage.app',
  messagingSenderId: '587036331214',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export default app;
