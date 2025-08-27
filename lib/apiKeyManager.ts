export class ApiKeyManager {
  private keys: string[] = [];
  private currentIndex: number = 0;
  private requestTimes: number[] = [];
  private readonly REQUEST_LIMIT = 30; // Max requests per minute
  private readonly TIME_WINDOW = 60 * 1000; // Time window in milliseconds

  addKeys(keys: string[]): void {
    const validKeys = keys.filter(key => key.trim().length > 0);
    // Remove duplicates using Array.from instead of spread operator
    this.keys = Array.from(new Set(validKeys));
    this.currentIndex = 0;
  }

  getNextKey(): string {
    if (this.keys.length === 0) {
      throw new Error('No API keys available');
    }
    const key = this.keys[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
    return key;
  }

  enforceRateLimit(): void {
    const currentTime = Date.now();
    
    // Remove old request times
    this.requestTimes = this.requestTimes.filter(
      time => time > currentTime - this.TIME_WINDOW
    );

    // Check if we've hit the rate limit
    if (this.requestTimes.length >= this.REQUEST_LIMIT) {
      const oldestRequest = Math.min(...this.requestTimes);
      const sleepTime = this.TIME_WINDOW - (currentTime - oldestRequest);
      
      if (sleepTime > 0) {
        console.warn(`Rate limit reached. Need to wait ${sleepTime}ms`);
        throw new Error(`Rate limit reached. Please wait ${Math.ceil(sleepTime / 1000)} seconds.`);
      }
    }

    // Add current request time
    this.requestTimes.push(currentTime);
  }

  getStatus(): { 
    apiKeysCount: number; 
    currentRequests: number; 
    requestLimit: number; 
  } {
    const currentTime = Date.now();
    const activeRequests = this.requestTimes.filter(
      time => time > currentTime - this.TIME_WINDOW
    ).length;

    return {
      apiKeysCount: this.keys.length,
      currentRequests: activeRequests,
      requestLimit: this.REQUEST_LIMIT
    };
  }

  hasKeys(): boolean {
    return this.keys.length > 0;
  }
}

// Global instance for serverless environment
let globalKeyManager: ApiKeyManager | null = null;

export function getKeyManager(): ApiKeyManager {
  if (!globalKeyManager) {
    globalKeyManager = new ApiKeyManager();
  }
  return globalKeyManager;
}
