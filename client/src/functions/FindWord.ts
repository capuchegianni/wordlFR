interface GuessResult {
  [key: string]: 'right' | 'partial' | 'wrong';
}

interface GuessResponse {
  result: GuessResult;
  isCorrect: boolean;
  dailyWord?: string;
}

export class WordleGame {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  async submitGuess(word: string): Promise<GuessResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/guess`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ word }),
      });

      if (!response.ok) {
        const errorData = await response.json();

        throw new Error(errorData.error || 'Failed to submit guess');
      }

      return await response.json();
    } catch (error) {
      console.error('Error submitting guess:', error);
      throw error;
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`);

      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}