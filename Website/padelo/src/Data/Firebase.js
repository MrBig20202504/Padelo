import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyByw7fF2bdUc-4AzWZORigVQc8nS7gKlo0",
  authDomain: "padelo-815d3.firebaseapp.com",
  projectId: "padelo-815d3",
  storageBucket: "padelo-815d3.firebasestorage.app",
  messagingSenderId: "783753087229",
  appId: "1:783753087229:web:b52d5a35d93af6062e5694",
  measurementId: "G-Z8SVWY81XK"
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

export async function getFCMToken() {
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      const notificationToken = await getToken(messaging, { vapidKey: "BNu8lun7a7DyPSp3LBxc3_T-2NFlnSD6vrbFcgHTQd4JSpV93PTe4nbWv_jUTU-vNFPpVQSYI9qgPBGkWLsDyvQ" });
      return notificationToken;
    }
    return null;
  } catch (error) {
    console.error("FCM error:", error);
    return null;
  }
}

export { getToken, onMessage };