const { initializeApp } = require("firebase/app");
const { getFirestore, collection, getDocs, doc, setDoc } = require("firebase/firestore");

const firebaseConfig = {
  apiKey: "AIzaSyDEDSyvIeyx7Q9hhCxYhs8z_C974NHJvE4",
  authDomain: "growth-f0a95.firebaseapp.com",
  projectId: "growth-f0a95",
  storageBucket: "growth-f0a95.firebasestorage.app",
  messagingSenderId: "596173045410",
  appId: "1:596173045410:web:27aba49af4f834362521fb",
  measurementId: "G-CPCHLTXX4V"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function test() {
  try {
    const snap = await getDocs(collection(db, "admins"));
    console.log("Success! Admins:", snap.docs.length);
  } catch(e) {
    console.error("Error reading admins:", e.code, e.message);
  }
}

test();
