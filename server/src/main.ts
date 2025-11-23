import express, { Request, Response, NextFunction } from "express";
import * as dotenv from "dotenv";
import { getDailyWord, isValidWord, compareWords, GuessResponse } from "./dailyWord";

dotenv.config({ path: "../.env" });

interface TokenRequest {
  code: string;
}

interface TokenResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
  refresh_token?: string;
}

interface ErrorResponse {
  error: string;
}

const app = express();
const port: number = 3001;

app.use(express.json());
app.use(express.static("public"))

app.use((_: Request, res: Response, next: NextFunction) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  next();
});

app.post("/api/token", async (req: Request<{}, TokenResponse | ErrorResponse, TokenRequest>, res: Response<TokenResponse | ErrorResponse>) => {
  try {
    const { code } = req.body;
    if (!code)
      return res.status(400).json({ error: "Authorization code is required" });

    if (!process.env.VITE_DISCORD_CLIENT_ID || !process.env.DISCORD_CLIENT_SECRET)
      return res.status(500).json({ error: "Missing environment variables" });

    const response = await fetch(`https://discord.com/api/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        client_id: process.env.VITE_DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code
      })
    });

    const tokenData = await response.json() as TokenResponse;

    if (!response.ok)
      return res.status(400).json({ error: "Discord OAuth failed" });

    res.json({ access_token: tokenData.access_token });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: errorMessage });
  }
});

app.post("/api/guess", (req, res) => {
  const { word } = req.body;
  if (!word || typeof word !== "string" || word.length !== 5)
    return res.status(400).json({
      error: "Invalid word format. Must be exactly 5 letters."
    });

  if (!isValidWord(word))
    return res.status(200).json("Word not found in dictionary.");

  const dailyWord = getDailyWord();
  const result = compareWords(word, dailyWord);
  const isCorrect = word === dailyWord;
  const response: GuessResponse = {
    result,
    isCorrect
  };

  if (isCorrect)
    response.dailyWord = dailyWord;
  res.status(200).json(response);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Minimal server listening at http://localhost:${port}`);
});
