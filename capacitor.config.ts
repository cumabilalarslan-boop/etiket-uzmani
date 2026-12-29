import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.labelhunter.app",
  appName: "Label Hunter",
  webDir: "capacitor-web",
  server: {
    // Canlı Label Hunter sunucumuz (Vercel + Gemini API + Firebase Auth/Firestore)
    url: process.env.CAPACITOR_SERVER_URL || "https://label-hunter-nine.vercel.app",
    cleartext: false,
    allowNavigation: [
      "label-hunter-nine.vercel.app",
      "*.vercel.app",
      "label-hunter.cloud.run",
      "*.cloud.run",
      "jittery-seeker-35zxv.firebaseapp.com",
      "accounts.google.com",
    ],
  },
  ios: {
    contentInset: "automatic",
    preferredContentMode: "mobile",
    backgroundColor: "#162722",
  },
  android: {
    backgroundColor: "#162722",
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
