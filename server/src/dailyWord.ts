import wordList from "../words.json";

export interface WordsData {
  words: string[];
}

export interface GuessResult {
  [key: string]: "right" | "partial" | "wrong";
}

export interface GuessResponse {
  result: GuessResult;
  isCorrect: boolean;
  dailyWord?: string;
}

export function getDailyWord(offset = 0) {
  if (!wordList || !wordList.length)
    return "";

  const today = new Date(new Date().toUTCString());
  const dayIndex = Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
  const index = (dayIndex + offset) % wordList.length;

  return wordList[index];
}

export const isValidWord = (word: string): boolean => {
  if (!wordList || !wordList.length)
    return false;
  return wordList.includes(word);
};

export const compareWords = (guess: string, target: string): GuessResult => {
  const result: GuessResult = { };
  const targetChars = target.split("");
  const guessChars = guess.split("");
  const targetCharCount: { [key: string]: number } = { };

  for (let i = 0; i < targetChars.length; i++) {
    if (guessChars[i] === targetChars[i])
      result[i.toString()] = "right";
    else
      targetCharCount[targetChars[i]] = (targetCharCount[targetChars[i]] || 0) + 1;
  }
  for (let i = 0; i < guessChars.length; i++) {
    if (result[i.toString()] === "right")
      continue;

    const char = guessChars[i];

    if (targetCharCount[char] > 0) {
      result[i.toString()] = "partial";
      targetCharCount[char]--;
    } else {
      result[i.toString()] = "wrong";
    }
  }
  return result;
};
