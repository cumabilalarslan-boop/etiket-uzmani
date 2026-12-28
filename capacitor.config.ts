import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.labelhunter.app",
  appName: "Label Hunter",
  webDir: "capacitor-web",
  server: {
    // Canlı Cloud Run sunucumuz: Next.js API Route (/api/analyze-label),
    // Firebase Auth ve anında güncellemeler doğrudan native kabuk içinde çalışır.
    url:
      process.env.CAPACITOR_SERVER_URL ||
      "https://etiket-uzmani-572586183791.europe-west2.run.app",
    cleartext: false,
    allowNavigation: [
      "etiket-uzmani-572586183791.europe-west2.run.app",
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
