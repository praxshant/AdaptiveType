// Calculate typing metrics
export interface TypingMetrics {
  wpm: number;
  accuracy: number;
  errorRate: number;
  consistency: number;
  averageKeyTime: number;
  totalErrors: number;
  totalCharacters: number;
}

export interface KeystrokeData {
  key: string;
  timestamp: number;
  pressTime: number;
  releaseTime: number;
}

// Calculate typing metrics
export const calculateMetrics = (
  input: string, 
  passage: string, 
  startTime: number | null
): TypingMetrics => {
  // Compute words per minute (WPM)
  const wpm = computeWpm(input, passage, startTime);
  
  // Compute accuracy
  const accuracy = computeAccuracy(input, passage);
  
  // Identify error patterns
  const errors = identifyErrors(input, passage);
  
  // Calculate consistency
  const consistency = computeConsistency(input, passage);
  
  // Calculate average key time
  const averageKeyTime = computeAverageKeyTime(input, startTime);
  
  // Return metrics object
  return {
    wpm,
    accuracy,
    errorRate: 100 - accuracy,
    consistency,
    averageKeyTime,
    totalErrors: errors.length,
    totalCharacters: input.length
  };
};

// Compute WPM
export const computeWpm = (
  input: string, 
  passage: string, 
  startTime: number | null
): number => {
  if (!startTime || input.length === 0) return 0;
  
  // Calculate word count from input (5 characters = 1 word)
  const wordCount = input.length / 5;
  
  // Compute elapsed time in minutes
  const elapsedTimeMinutes = (Date.now() - startTime) / (1000 * 60);
  
  // Compute WPM based on elapsed time
  const wpm = wordCount / elapsedTimeMinutes;
  
  return Math.max(0, wpm);
};

// Compute accuracy
export const computeAccuracy = (input: string, passage: string): number => {
  if (passage.length === 0) return 100;
  
  // Compare input to passage character-by-character
  const matches = countMatches(input, passage);
  
  // Calculate accuracy percentage
  const accuracy = (matches / Math.max(input.length, passage.length)) * 100;
  
  return Math.min(100, Math.max(0, accuracy));
};

// Count character matches
export const countMatches = (input: string, passage: string): number => {
  let matches = 0;
  const minLength = Math.min(input.length, passage.length);
  
  for (let i = 0; i < minLength; i++) {
    if (input[i] === passage[i]) {
      matches++;
    }
  }
  
  return matches;
};

// Identify errors
export const identifyErrors = (input: string, passage: string): Array<{
  position: number;
  expected: string;
  actual: string;
}> => {
  const errors: Array<{
    position: number;
    expected: string;
    actual: string;
  }> = [];
  
  const minLength = Math.min(input.length, passage.length);
  
  for (let i = 0; i < minLength; i++) {
    if (input[i] !== passage[i]) {
      errors.push({
        position: i,
        expected: passage[i],
        actual: input[i]
      });
    }
  }
  
  // Add extra characters as errors
  for (let i = minLength; i < input.length; i++) {
    errors.push({
      position: i,
      expected: '',
      actual: input[i]
    });
  }
  
  return errors;
};

// Compute consistency (how evenly spaced the typing is)
export const computeConsistency = (input: string, passage: string): number => {
  if (input.length < 2) return 100;
  
  // This is a simplified consistency calculation
  // In a real implementation, you'd analyze keystroke timing data
  const accuracy = computeAccuracy(input, passage);
  const errorRate = 100 - accuracy;
  
  // Higher accuracy generally means more consistent typing
  // This is a rough approximation
  return Math.max(0, Math.min(100, accuracy + (100 - errorRate) / 2));
};

// Compute average key time
export const computeAverageKeyTime = (
  input: string, 
  startTime: number | null
): number => {
  if (!startTime || input.length === 0) return 0;
  
  const elapsedTime = Date.now() - startTime;
  const averageKeyTime = elapsedTime / input.length;
  
  return averageKeyTime;
};

// Analyze typing patterns
export const analyzeTypingPatterns = (keystrokes: KeystrokeData[]): {
  commonErrors: string[];
  slowKeys: string[];
  fastKeys: string[];
  rhythm: number;
} => {
  if (keystrokes.length === 0) {
    return {
      commonErrors: [],
      slowKeys: [],
      fastKeys: [],
      rhythm: 0
    };
  }
  
  // Group keystrokes by key
  const keyStats: Record<string, number[]> = {};
  
  keystrokes.forEach(keystroke => {
    if (!keyStats[keystroke.key]) {
      keyStats[keystroke.key] = [];
    }
    keyStats[keystroke.key].push(keystroke.releaseTime - keystroke.pressTime);
  });
  
  // Calculate average times for each key
  const keyAverages: Record<string, number> = {};
  Object.keys(keyStats).forEach(key => {
    const times = keyStats[key];
    keyAverages[key] = times.reduce((sum, time) => sum + time, 0) / times.length;
  });
  
  // Find slow and fast keys
  const allTimes = Object.values(keyAverages);
  const avgTime = allTimes.reduce((sum, time) => sum + time, 0) / allTimes.length;
  const threshold = avgTime * 0.5; // 50% threshold
  
  const slowKeys = Object.keys(keyAverages).filter(key => keyAverages[key] > avgTime + threshold);
  const fastKeys = Object.keys(keyAverages).filter(key => keyAverages[key] < avgTime - threshold);
  
  // Calculate rhythm (standard deviation of key times)
  const variance = allTimes.reduce((sum, time) => sum + Math.pow(time - avgTime, 2), 0) / allTimes.length;
  const rhythm = Math.sqrt(variance);
  
  return {
    commonErrors: [], // Would be populated from error analysis
    slowKeys,
    fastKeys,
    rhythm
  };
};

// Calculate typing speed over time
export const calculateSpeedOverTime = (
  keystrokes: KeystrokeData[], 
  windowSize: number = 10
): Array<{ timestamp: number; wpm: number }> => {
  const speedData: Array<{ timestamp: number; wpm: number }> = [];
  
  for (let i = windowSize; i < keystrokes.length; i++) {
    const window = keystrokes.slice(i - windowSize, i);
    const startTime = window[0].timestamp;
    const endTime = window[window.length - 1].timestamp;
    const duration = (endTime - startTime) / (1000 * 60); // minutes
    
    if (duration > 0) {
      const wordCount = window.length / 5; // 5 characters per word
      const wpm = wordCount / duration;
      speedData.push({
        timestamp: endTime,
        wpm: Math.max(0, wpm)
      });
    }
  }
  
  return speedData;
};

// Generate typing report
export const generateTypingReport = (metrics: TypingMetrics, patterns: any): {
  summary: string;
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
} => {
  const summary = `You typed at ${metrics.wpm.toFixed(1)} WPM with ${metrics.accuracy.toFixed(1)}% accuracy.`;
  
  const recommendations: string[] = [];
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  
  // Analyze performance and generate recommendations
  if (metrics.wpm < 30) {
    recommendations.push('Focus on building typing speed through regular practice');
    weaknesses.push('Typing speed needs improvement');
  } else if (metrics.wpm > 60) {
    strengths.push('Excellent typing speed');
  }
  
  if (metrics.accuracy < 90) {
    recommendations.push('Work on accuracy before increasing speed');
    weaknesses.push('Accuracy needs improvement');
  } else {
    strengths.push('High accuracy');
  }
  
  if (metrics.consistency < 70) {
    recommendations.push('Practice maintaining consistent typing rhythm');
    weaknesses.push('Inconsistent typing rhythm');
  } else {
    strengths.push('Consistent typing rhythm');
  }
  
  return {
    summary,
    recommendations,
    strengths,
    weaknesses
  };
};
