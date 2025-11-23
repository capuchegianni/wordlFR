import React, { useState, useEffect, useRef } from "react";
import { DiscordSDK } from "@discord/embedded-app-sdk";

interface AuthResponse {
  access_token: string;
}

const App: React.FC = () => {
  const [, setDiscord] = useState<DiscordSDK | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const initializingRef = useRef<boolean>(false);

  useEffect(() => {
    if (initializingRef.current) return;

    const initDiscord = async (): Promise<void> => {
      initializingRef.current = true;

      try {
        const discordSDK = new DiscordSDK(import.meta.env.VITE_DISCORD_CLIENT_ID);

        await discordSDK.ready();

        const { code } = await discordSDK.commands.authorize({
          client_id: import.meta.env.VITE_DISCORD_CLIENT_ID,
          response_type: "code",
          state: "",
          prompt: "none",
          scope: ["identify", "guilds", "applications.commands"],
        });

        const res = await fetch("/api/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ code }),
        });

        if (!res.ok)
          throw new Error(`Token request failed: ${res.status}`);

        const tokenData: AuthResponse = await res.json();
        const auth = await discordSDK.commands.authenticate({
          access_token: tokenData.access_token,
        });
        if (!auth) {
          throw new Error("Authentication failed");
        }

        setDiscord(discordSDK);
        setIsReady(true);
      } catch (err) {
        console.error(err);
        setError(true);
        initializingRef.current = false;
      }
    };

    initDiscord();
  }, []);

  if (error) {
    return (
      <div className="app-container">
        <div className="content-center">
          <div className="error-icon">
            ⚠️ Une erreur est survenue :(
          </div>
          <p className="error-text">
            Merci de redémarrer le jeu.
          </p>
        </div>
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="app-container">
        <div className="content-center">
          <div className="spinner"></div>
          <div className="subtitle">
            Chargement du mot du jour...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="game-container">
        <h1 className="title">WordlFR 🇫🇷</h1>
        <button className="start-btn">
          Démarrer le jeu
        </button>
      </div>
    </div>
  );
};

export default App;
