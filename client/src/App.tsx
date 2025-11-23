import { useState, useEffect, useRef } from "react";
import { DiscordSDK } from "@discord/embedded-app-sdk";
import GameComponent from "./Game";

interface AuthResponse {
  access_token: string;
}

const App = () => {
  const [, setDiscord] = useState<DiscordSDK | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [compact, setCompact] = useState(false);
  const initializingRef = useRef<boolean>(false);

  useEffect(() => {
    const check = () => setCompact(window.innerWidth < 350 || window.innerHeight < 350);

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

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

        discordSDK.commands.setConfig({
          use_interactive_pip: false
        });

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

  const [view, setView] = useState<"home"|"game">("home");

  if (error) {
    return (
      <div className="app-container">
        <div className="content-center">
          <div className="error-icon disable-selection">
            ⚠️ Une erreur est survenue :(
          </div>
          <p className="error-text disable-selection">
            Merci de redémarrer le jeu.
          </p>
        </div>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="wordle-game compact-view" style={{ "textAlign": "center" }}>
          <h1 className="title disable-selection">WordlFR 🇫🇷</h1>
          <img src="wordle.png" />
      </div>
    );
  }

  if (!isReady) {
    return (
      <div className="app-container">
        <div className="content-center">
          <div className="spinner"></div>
          <div className="subtitle disable-selection">Chargement du mot du jour...</div>
        </div>
      </div>
    );
  }

  if (view === "home") {
    return (
      <div className="app-container">
        <div className="game-container">
          <h1 className="title disable-selection">WordlFR 🇫🇷</h1>
          <div style={{display: "flex", gap: 12}}>
            <button className="start-btn disable-selection" onClick={() => setView("game")}>Démarrer le jeu</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div style={{ width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 10 }}>
          <h1 className="title disable-selection">WordlFR 🇫🇷</h1>
          <div />
        </div>

        <GameComponent />
      </div>
    </div>
  );
};

export default App;
