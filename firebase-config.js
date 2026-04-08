// ═══════════════════════════════════════════════════════════
//  FIREBASE CONFIG — substitua pelos dados do SEU projeto
//  Como obter: console.firebase.google.com → Seu projeto →
//  Configurações do projeto → Seus aplicativos → SDK
// ═══════════════════════════════════════════════════════════
const firebaseConfig = {
  apiKey: "AIzaSyDWXvmWpN9cE6xETgiyrHoIqWCCVlOGYYw",
  authDomain: "barbearia-4df18.firebaseapp.com",
  projectId: "barbearia-4df18",
  storageBucket: "barbearia-4df18.firebasestorage.app",
  messagingSenderId: "329257296588",
  appId: "1:329257296588:web:ac236ecc90674cc6489869"
};
// Inicializa Firebase
firebase.initializeApp(firebaseConfig);
const db   = firebase.firestore();
const auth = firebase.auth();
