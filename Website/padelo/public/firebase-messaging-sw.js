importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyByw7fF2bdUc-4AzWZORigVQc8nS7gKlo0",
    authDomain: "padelo-815d3.firebaseapp.com",
    projectId: "padelo-815d3",
    storageBucket: "padelo-815d3.firebasestorage.app",
    messagingSenderId: "783753087229",
    appId: "1:783753087229:web:b52d5a35d93af6062e5694",
    measurementId: "G-Z8SVWY81XK"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(payload => {
    const notificationTitle = payload.notification.title;
    const notificationOptions = { body: payload.notification.body };
    self.registration.showNotification(notificationTitle, notificationOptions);
});