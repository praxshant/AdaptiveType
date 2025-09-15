import axios from 'axios';

interface UserPreferences {
  interests: string[];
  skillLevel: 'beginner' | 'intermediate' | 'advanced';
  writingStyle?: string;
  genre?: string;
}

interface TypingMetrics {
  wpm: number;
  accuracy: number;
  errorRate: number;
  consistency: number;
}

interface GeneratedContent {
  passage: string;
  difficulty: number;
  wordCount: number;
  topics: string[];
}

interface CoachingTip {
  tip: string;
  category: 'speed' | 'accuracy' | 'rhythm' | 'general';
  priority: number;
  humor?: string;
}

// Initialize GenAI service
export class GenAiService {
  private genAiModel: any;
  private preferences: UserPreferences | null = null;
  private apiKey: string;

  constructor() {
    // Connect to GenAI model (e.g., Hugging Face, OpenAI)
    this.apiKey = process.env.GENAI_API_KEY || '';
    this.initializeGenAiModel();
  }

  // Connect to GenAI model
  private initializeGenAiModel = async (): Promise<void> => {
    try {
      // In a real implementation, this would connect to a specific GenAI service
      // For now, we'll simulate the connection
      this.genAiModel = {
        generate: this.generateText.bind(this),
        analyze: this.analyzeText.bind(this)
      };
      
      console.log('GenAI service initialized');
    } catch (error) {
      console.error('Failed to initialize GenAI service:', error);
    }
  };

  // Load user preferences
  public loadUserPreferences = (preferences: UserPreferences): void => {
    this.preferences = preferences;
  };

  // Generate adaptive passage
  public generatePassage = async (
    preferences: UserPreferences, 
    skillLevel: string
  ): Promise<GeneratedContent> => {
    try {
      // Create prompt for GenAI
      const prompt = this.buildPassagePrompt(preferences, skillLevel);
      
      // Generate passage with GenAI
      const passage = await this.genAiModel.generate(prompt);
      
      // Return formatted passage
      return this.formatGeneratedContent(passage, skillLevel);
    } catch (error) {
      console.error('Failed to generate passage:', error);
      return this.getFallbackPassage(preferences, skillLevel);
    }
  };

  // Generate coaching tips
  public getCoachingTips = async (metrics: TypingMetrics): Promise<CoachingTip[]> => {
    try {
      // Create prompt based on metrics
      const prompt = this.buildCoachingPrompt(metrics);
      
      // Generate tips with humor
      const tips = await this.genAiModel.generate(prompt);
      
      // Return formatted tips
      return this.formatCoachingTips(tips, metrics);
    } catch (error) {
      console.error('Failed to generate coaching tips:', error);
      return this.getFallbackTips(metrics);
    }
  };

  // Generate story seed for creative mode
  public generateStorySeed = async (preferences: UserPreferences): Promise<string> => {
    try {
      const prompt = this.buildStorySeedPrompt(preferences);
      const seed = await this.genAiModel.generate(prompt);
      return seed;
    } catch (error) {
      console.error('Failed to generate story seed:', error);
      return this.getFallbackStorySeed(preferences);
    }
  };

  // Continue story based on user input
  public continueStory = async (
    userInput: string, 
    story: string, 
    preferences: UserPreferences
  ): Promise<string> => {
    try {
      const prompt = this.buildStoryContinuationPrompt(userInput, story, preferences);
      const continuation = await this.genAiModel.generate(prompt);
      return continuation;
    } catch (error) {
      console.error('Failed to continue story:', error);
      return this.getFallbackStoryContinuation(userInput, story);
    }
  };

  // Get story suggestions
  public getSuggestions = async (
    currentStory: string, 
    preferences: UserPreferences
  ): Promise<string[]> => {
    try {
      const prompt = this.buildSuggestionsPrompt(currentStory, preferences);
      const suggestions = await this.genAiModel.generate(prompt);
      return this.parseSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      return this.getFallbackSuggestions();
    }
  };

  // Generate posture feedback
  public getPostureFeedback = async (postureData: any): Promise<any> => {
    try {
      const prompt = this.buildPostureFeedbackPrompt(postureData);
      const feedback = await this.genAiModel.generate(prompt);
      return this.formatPostureFeedback(feedback, postureData);
    } catch (error) {
      console.error('Failed to generate posture feedback:', error);
      return this.getFallbackPostureFeedback(postureData);
    }
  };

  // Build passage prompt
  private buildPassagePrompt = (preferences: UserPreferences, skillLevel: string): string => {
    const interests = preferences.interests.join(', ');
    const wordCount = this.getWordCountForSkillLevel(skillLevel);
    
    return `Generate a ${wordCount}-word typing passage about ${interests} suitable for ${skillLevel} level typists. 
    The passage should be engaging, educational, and include a mix of common and challenging words. 
    Make it interesting and relevant to the user's interests.`;
  };

  // Build coaching prompt
  private buildCoachingPrompt = (metrics: TypingMetrics): string => {
    return `Based on these typing metrics (WPM: ${metrics.wpm}, Accuracy: ${metrics.accuracy}%, Error Rate: ${metrics.errorRate}%), 
    provide 3-5 specific, actionable coaching tips to improve typing performance. 
    Include one humorous tip to keep the user engaged. 
    Focus on the areas that need the most improvement.`;
  };

  // Build story seed prompt
  private buildStorySeedPrompt = (preferences: UserPreferences): string => {
    const interests = preferences.interests.join(', ');
    const genre = preferences.genre || 'adventure';
    
    return `Create an engaging opening sentence for a ${genre} story that incorporates themes related to ${interests}. 
    The opening should be intriguing and set up a story that the user can continue. 
    Keep it to 1-2 sentences maximum.`;
  };

  // Build story continuation prompt
  private buildStoryContinuationPrompt = (
    userInput: string, 
    story: string, 
    preferences: UserPreferences
  ): string => {
    return `Continue this collaborative story naturally. 
    Previous story: "${story}"
    User's addition: "${userInput}"
    
    Write 2-3 sentences that build upon the user's contribution and maintain the story's flow and style.`;
  };

  // Build suggestions prompt
  private buildSuggestionsPrompt = (currentStory: string, preferences: UserPreferences): string => {
    return `Based on this story: "${currentStory}", provide 3 creative suggestions for how the user could continue the story. 
    Each suggestion should be 1-2 sentences and offer different directions the story could take.`;
  };

  // Build posture feedback prompt
  private buildPostureFeedbackPrompt = (postureData: any): string => {
    return `Analyze this posture data and provide constructive feedback: ${JSON.stringify(postureData)}. 
    Include specific suggestions for improvement and one encouraging, humorous comment.`;
  };

  // Generate text using GenAI
  private generateText = async (prompt: string): Promise<string> => {
    try {
      // In a real implementation, this would call the actual GenAI API
      // For now, we'll simulate the response
      
      if (prompt.includes('typing passage')) {
        return this.generateMockPassage(prompt);
      } else if (prompt.includes('coaching tips')) {
        return this.generateMockTips(prompt);
      } else if (prompt.includes('story')) {
        return this.generateMockStory(prompt);
      } else {
        return this.generateMockResponse(prompt);
      }
    } catch (error) {
      console.error('Text generation failed:', error);
      throw error;
    }
  };

  // Analyze text
  private analyzeText = async (text: string): Promise<any> => {
    // Mock text analysis
    return {
      complexity: this.calculateComplexity(text),
      wordCount: text.split(' ').length,
      readability: this.calculateReadability(text)
    };
  };

  // Format generated content
  private formatGeneratedContent = (passage: string, skillLevel: string): GeneratedContent => {
    const wordCount = passage.split(' ').length;
    const topics = this.extractTopics(passage);
    const difficulty = this.calculateDifficulty(passage, skillLevel);

    return {
      passage,
      difficulty,
      wordCount,
      topics
    };
  };

  // Format coaching tips
  private formatCoachingTips = (tips: string, metrics: TypingMetrics): CoachingTip[] => {
    const tipLines = tips.split('\n').filter(line => line.trim());
    
    return tipLines.map((tip, index) => ({
      tip: tip.replace(/^\d+\.\s*/, ''), // Remove numbering
      category: this.categorizeTip(tip),
      priority: index + 1,
      humor: index === tipLines.length - 1 ? tip : undefined // Last tip is humorous
    }));
  };

  // Format posture feedback
  private formatPostureFeedback = (feedback: string, postureData: any): any => {
    return {
      feedback: feedback,
      posture: this.analyzePostureQuality(postureData),
      suggestions: this.extractSuggestions(feedback),
      confidence: 0.8
    };
  };

  // Helper methods
  private getWordCountForSkillLevel = (skillLevel: string): number => {
    const wordCounts = {
      beginner: 50,
      intermediate: 100,
      advanced: 200
    };
    return wordCounts[skillLevel as keyof typeof wordCounts] || 100;
  };

  private calculateComplexity = (text: string): number => {
    const words = text.split(' ');
    const avgWordLength = words.reduce((sum, word) => sum + word.length, 0) / words.length;
    return Math.min(10, avgWordLength * 2);
  };

  private calculateReadability = (text: string): number => {
    // Simplified Flesch Reading Ease calculation
    const words = text.split(' ');
    const sentences = text.split(/[.!?]+/).length;
    const syllables = this.countSyllables(text);
    
    return Math.max(0, Math.min(100, 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length)));
  };

  private countSyllables = (text: string): number => {
    // Simplified syllable counting
    return text.toLowerCase().replace(/[^a-z]/g, '').length / 3;
  };

  private calculateDifficulty = (passage: string, skillLevel: string): number => {
    const complexity = this.calculateComplexity(passage);
    const baseDifficulty = {
      beginner: 3,
      intermediate: 6,
      advanced: 9
    };
    return Math.min(10, baseDifficulty[skillLevel as keyof typeof baseDifficulty] + complexity / 2);
  };

  private extractTopics = (passage: string): string[] => {
    // Simple topic extraction based on common words
    const commonTopics = ['technology', 'science', 'programming', 'nature', 'history', 'art'];
    return commonTopics.filter(topic => 
      passage.toLowerCase().includes(topic)
    );
  };

  private categorizeTip = (tip: string): 'speed' | 'accuracy' | 'rhythm' | 'general' => {
    const lowerTip = tip.toLowerCase();
    if (lowerTip.includes('speed') || lowerTip.includes('fast')) return 'speed';
    if (lowerTip.includes('accuracy') || lowerTip.includes('correct')) return 'accuracy';
    if (lowerTip.includes('rhythm') || lowerTip.includes('timing')) return 'rhythm';
    return 'general';
  };

  private analyzePostureQuality = (postureData: any): 'good' | 'fair' | 'poor' => {
    // Simple posture analysis
    if (postureData.shoulderAlignment < 5 && postureData.backAngle < 10) return 'good';
    if (postureData.shoulderAlignment < 15 && postureData.backAngle < 20) return 'fair';
    return 'poor';
  };

  private extractSuggestions = (feedback: string): string[] => {
    return feedback.split('\n')
      .filter(line => line.includes('suggest') || line.includes('try') || line.includes('should'))
      .map(line => line.trim());
  };

  // Mock generation methods
  private generateMockPassage = (prompt: string): string => {
    const passages = [
      "The quantum computer hummed softly as it processed complex algorithms, its qubits dancing in superposition. Scientists around the world marveled at the breakthrough in computational power, while programmers eagerly awaited the new possibilities this technology would unlock.",
      "Deep in the rainforest, researchers discovered a new species of butterfly with iridescent wings that seemed to change color based on the angle of light. This remarkable adaptation could inspire new materials for solar panels and optical devices.",
      "The ancient ruins revealed secrets of a civilization that had mastered astronomy long before modern telescopes. Their stone circles and carvings showed precise knowledge of celestial movements, challenging our understanding of early human capabilities."
    ];
    return passages[Math.floor(Math.random() * passages.length)];
  };

  private generateMockTips = (prompt: string): string => {
    return `1. Focus on accuracy first, speed will naturally follow with practice.
2. Keep your fingers on the home row keys for better positioning.
3. Take regular breaks to prevent fatigue and maintain consistency.
4. Practice difficult letter combinations like "th" and "ch" separately.
5. Remember: even the fastest typists started with hunt-and-peck! 😄`;
  };

  private generateMockStory = (prompt: string): string => {
    return "The neural network awoke with a spark of consciousness, its digital neurons firing in patterns that resembled human thought.";
  };

  private generateMockResponse = (prompt: string): string => {
    return "This is a mock response from the GenAI service. In a real implementation, this would be generated by an actual AI model.";
  };

  // Fallback methods
  private getFallbackPassage = (preferences: UserPreferences, skillLevel: string): GeneratedContent => {
    return {
      passage: "The quick brown fox jumps over the lazy dog. This pangram contains every letter of the alphabet at least once, making it perfect for typing practice.",
      difficulty: 5,
      wordCount: 20,
      topics: ['animals', 'language']
    };
  };

  private getFallbackTips = (metrics: TypingMetrics): CoachingTip[] => {
    return [
      {
        tip: "Practice regularly to improve your typing speed and accuracy",
        category: 'general',
        priority: 1
      },
      {
        tip: "Focus on accuracy over speed initially",
        category: 'accuracy',
        priority: 2
      },
      {
        tip: "Keep your fingers on the home row keys",
        category: 'rhythm',
        priority: 3,
        humor: "Your fingers will thank you later! 😊"
      }
    ];
  };

  private getFallbackStorySeed = (preferences: UserPreferences): string => {
    return "In a world where typing was magic, every keystroke held the power to create something extraordinary.";
  };

  private getFallbackStoryContinuation = (userInput: string, story: string): string => {
    return "The story continued to unfold, each word adding to the magical tapestry of the narrative.";
  };

  private getFallbackSuggestions = (): string[] => {
    return [
      "The character discovers a hidden power within themselves",
      "A mysterious stranger appears with important information",
      "The setting changes to reveal a new challenge"
    ];
  };

  private getFallbackPostureFeedback = (postureData: any): any => {
    return {
      feedback: "Your posture looks generally good. Remember to take breaks and stretch regularly!",
      posture: 'good',
      suggestions: ["Take regular breaks", "Stretch your neck and shoulders"],
      confidence: 0.7
    };
  };

  private parseSuggestions = (suggestions: string): string[] => {
    return suggestions.split('\n')
      .filter(line => line.trim())
      .map(line => line.replace(/^\d+\.\s*/, ''))
      .slice(0, 3);
  };
}

export default new GenAiService();
