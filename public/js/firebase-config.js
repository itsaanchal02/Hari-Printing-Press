// Firebase settings for Hari Printing Press.
// This config is public by design (it identifies the project; it is not a password).
// Security comes from firestore.rules.
export const firebaseConfig = {
  apiKey: "AIzaSyCfQ9IBlwFdLhO66UyD6lBAeS97KQezIuA",
  authDomain: "hari-printing-press.firebaseapp.com",
  projectId: "hari-printing-press",
  storageBucket: "hari-printing-press.firebasestorage.app",
  messagingSenderId: "254356444890",
  appId: "1:254356444890:web:5d7fd314ccc2a9956db7e3"
};

// Who can open the admin panel. Admin must log in with "Continue with Google".
// If you change this list, change the same list in firestore.rules too.
export const ADMIN_EMAILS = ["aanchal.goel143@gmail.com", "goyalgraphicssmk@gmail.com"];
