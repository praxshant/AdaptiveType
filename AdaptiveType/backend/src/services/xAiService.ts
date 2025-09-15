import axios from 'axios';

interface XaiQuery {
  query: string;
  context?: string;
  userMetrics?: any;
  conversationHistory?: any[];
}

interface XaiResponse {
  response: string;
  context?: string;
  confidence?: number;
  reasoning?: string;
}

interface ReasoningInsights {
  insights: string[];
  analysis: string;
  recommendations: string[];
  curiosity: string;
}

// Initialize xAI service
export class XaiService {
  private xaiApi: any;
  private context: any;
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    // Connect to xAI API
    this.apiKey = process.env.XAI_API_KEY || '';
    this.baseUrl = process.env.XAI_API_URL || 'https://x.ai/api';
    this.initializeXaiApi();
  }

  // Connect to xAI API
  private initializeXaiApi = async (): Promise<void> => {
    try {
      // Initialize xAI client
      this.xaiApi = axios.create({
        baseURL: this.baseUrl,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      // Load user context
      this.context = this.loadUserContext();
      
      console.log('xAI service initialized');
    } catch (error) {
      console.error('Failed to initialize xAI service:', error);
    }
  };

  // Load user context
  private loadUserContext = (): any => {
    // In a real implementation, this would load user-specific context
    return {
      typingLevel: 'intermediate',
      interests: ['technology', 'science'],
      learningStyle: 'adaptive',
      preferences: {
        humor: true,
        detailedExplanations: true,
        curiosityDriven: true
      }
    };
  };

  // Process user query
  public processQuery = async (query: string, passageContext?: string): Promise<XaiResponse> => {
    try {
      // Send query to xAI API with context
      const response = await this.xaiApi.post('/chat/completions', {
        model: 'grok-beta',
        messages: [
          {
            role: 'system',
            content: this.buildSystemPrompt(passageContext)
          },
          {
            role: 'user',
            content: query
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
        stream: false
      });

      // Return educational, humor-infused response
      return this.formatXaiResponse(response.data);
    } catch (error) {
      console.error('xAI query failed:', error);
      return this.getFallbackResponse(query);
    }
  };

  // Generate reasoning insights
  public getReasoningInsights = async (metrics: any): Promise<ReasoningInsights> => {
    try {
      // Send metrics to xAI API for analysis
      const response = await this.xaiApi.post('/reasoning/analyze', {
        data: metrics,
        context: 'typing_performance_analysis',
        include_curiosity: true
      });

      // Return insights with universal context
      return this.formatReasoningInsights(response.data);
    } catch (error) {
      console.error('Reasoning insights failed:', error);
      return this.getFallbackInsights(metrics);
    }
  };

  // Get posture insights
  public getPostureInsights = async (postureData: any): Promise<any> => {
    try {
      const response = await this.xaiApi.post('/reasoning/posture', {
        posture_data: postureData,
        context: 'ergonomic_analysis'
      });

      return this.formatPostureInsights(response.data);
    } catch (error) {
      console.error('Posture insights failed:', error);
      return this.getFallbackPostureInsights(postureData);
    }
  };

  // Analyze typing patterns with curiosity
  public analyzeTypingPatterns = async (patterns: any): Promise<any> => {
    try {
      const response = await this.xaiApi.post('/reasoning/patterns', {
        patterns: patterns,
        context: 'typing_behavior_analysis',
        curiosity_focus: true
      });

      return this.formatPatternAnalysis(response.data);
    } catch (error) {
      console.error('Pattern analysis failed:', error);
      return this.getFallbackPatternAnalysis(patterns);
    }
  };

  // Build system prompt
  private buildSystemPrompt = (passageContext?: string): string => {
    let prompt = `You are an intelligent typing tutor powered by xAI's Grok model. 
    Your role is to help users improve their typing skills through:
    - Educational explanations with universal context
    - Humor-infused responses (think Hitchhiker's Guide style)
    - Curiosity-driven insights
    - Ethical AI practices (no bias, transparent reasoning)
    
    User context: ${JSON.stringify(this.context)}
    
    Current typing context: ${passageContext || 'General typing practice'}`;

    return prompt;
  };

  // Format xAI response
  private formatXaiResponse = (data: any): XaiResponse => {
    const response = data.choices?.[0]?.message?.content || data.response || '';
    
    return {
      response: this.addHumorToResponse(response),
      context: data.context || 'typing_tutor',
      confidence: data.confidence || 0.8,
      reasoning: data.reasoning || 'Based on typing best practices and user context'
    };
  };

  // Format reasoning insights
  private formatReasoningInsights = (data: any): ReasoningInsights => {
    return {
      insights: data.insights || [],
      analysis: data.analysis || 'Analysis of typing performance patterns',
      recommendations: data.recommendations || [],
      curiosity: data.curiosity || 'What patterns might emerge with more practice?'
    };
  };

  // Format posture insights
  private formatPostureInsights = (data: any): any => {
    return {
      insights: data.insights || [],
      ergonomicAnalysis: data.ergonomic_analysis || 'Standard ergonomic assessment',
      recommendations: data.recommendations || [],
      healthContext: data.health_context || 'General health and wellness tips'
    };
  };

  // Format pattern analysis
  private formatPatternAnalysis = (data: any): any => {
    return {
      patternInsights: data.pattern_insights || [],
      behavioralAnalysis: data.behavioral_analysis || 'Typing behavior analysis',
      curiosityQuestions: data.curiosity_questions || [],
      learningRecommendations: data.learning_recommendations || []
    };
  };

  // Add humor to response
  private addHumorToResponse = (response: string): string => {
    const humorElements = [
      " (Remember, even the fastest typists started with hunt-and-peck!)",
      " (Your keyboard is your friend, not your foe!)",
      " (As Douglas Adams might say, don't panic about your typing speed!)",
      " (The answer to life, the universe, and everything might be 42, but the answer to better typing is practice!)"
    ];

    // Add humor occasionally (30% chance)
    if (Math.random() < 0.3) {
      const humor = humorElements[Math.floor(Math.random() * humorElements.length)];
      return response + humor;
    }

    return response;
  };

  // Mock xAI API calls for development
  private mockXaiCall = async (endpoint: string, data: any): Promise<any> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockResponses: Record<string, any> = {
      '/chat/completions': {
        choices: [{
          message: {
            content: this.generateMockResponse(data.messages?.[1]?.content || '')
          }
        }],
        context: 'typing_tutor',
        confidence: 0.85
      },
      '/reasoning/analyze': {
        insights: [
          'Your typing rhythm shows good consistency',
          'Consider focusing on accuracy before speed',
          'Your error patterns suggest common letter confusion'
        ],
        analysis: 'Comprehensive analysis of typing performance',
        recommendations: [
          'Practice difficult letter combinations',
          'Take regular breaks to maintain focus',
          'Use proper finger positioning'
        ],
        curiosity: 'How might your typing patterns change with different content types?'
      },
      '/reasoning/posture': {
        insights: [
          'Your head position is well-aligned',
          'Shoulder tension detected',
          'Good eye distance from screen'
        ],
        ergonomic_analysis: 'Standard ergonomic assessment',
        recommendations: [
          'Relax your shoulders',
          'Take regular stretch breaks',
          'Adjust chair height if needed'
        ],
        health_context: 'Ergonomic best practices for long-term health'
      },
      '/reasoning/patterns': {
        pattern_insights: [
          'Consistent rhythm in typing',
          'Good use of home row keys',
          'Some hesitation on complex words'
        ],
        behavioral_analysis: 'Typing behavior analysis',
        curiosity_questions: [
          'How does your typing change under pressure?',
          'What patterns emerge with different content types?'
        ],
        learning_recommendations: [
          'Practice with varied content',
          'Focus on problem areas',
          'Build muscle memory'
        ]
      }
    };

    return mockResponses[endpoint] || { response: 'Mock response' };
  };

  // Generate mock response
  private generateMockResponse = (query: string): string => {
    const responses = [
      "Based on your typing patterns, I'd recommend focusing on accuracy first. Speed naturally follows with practice, like a well-oiled machine learning algorithm!",
      "Your typing rhythm shows promise! Consider practicing difficult letter combinations like 'th' and 'ch' to build confidence.",
      "Great question! Typing speed and accuracy are like the yin and yang of keyboard mastery. Balance is key!",
      "I notice some interesting patterns in your typing. Let's explore what makes your unique style work for you."
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  // Fallback methods
  private getFallbackResponse = (query: string): XaiResponse => {
    return {
      response: "I'm having trouble connecting right now, but here's a general tip: practice makes perfect! Keep typing regularly and you'll see improvement.",
      context: 'fallback',
      confidence: 0.5,
      reasoning: 'Fallback response due to connection issues'
    };
  };

  private getFallbackInsights = (metrics: any): ReasoningInsights => {
    return {
      insights: [
        'Focus on consistent practice',
        'Accuracy is more important than speed initially',
        'Take regular breaks to maintain focus'
      ],
      analysis: 'Basic typing performance analysis',
      recommendations: [
        'Practice daily',
        'Use proper finger positioning',
        'Start with simple exercises'
      ],
      curiosity: 'How might your typing improve with regular practice?'
    };
  };

  private getFallbackPostureInsights = (postureData: any): any => {
    return {
      insights: [
        'Maintain good posture',
        'Keep your head level',
        'Relax your shoulders'
      ],
      ergonomicAnalysis: 'Basic ergonomic assessment',
      recommendations: [
        'Take regular breaks',
        'Stretch your neck and shoulders',
        'Adjust your chair height'
      ],
      healthContext: 'General ergonomic best practices'
    };
  };

  private getFallbackPatternAnalysis = (patterns: any): any => {
    return {
      patternInsights: [
        'Consistent typing rhythm',
        'Good use of home row keys'
      ],
      behavioralAnalysis: 'Basic typing behavior analysis',
      curiosityQuestions: [
        'How does your typing change with different content?'
      ],
      learningRecommendations: [
        'Practice regularly',
        'Focus on problem areas'
      ]
    };
  };

  // Public methods for external use
  public async query(query: string, context?: string): Promise<XaiResponse> {
    return this.processQuery(query, context);
  }

  public async analyze(data: any): Promise<ReasoningInsights> {
    return this.getReasoningInsights(data);
  }

  public async getCuriosityInsights(topic: string): Promise<string[]> {
    try {
      const response = await this.xaiApi.post('/curiosity/explore', {
        topic: topic,
        context: 'typing_learning'
      });

      return response.data.insights || [];
    } catch (error) {
      console.error('Curiosity insights failed:', error);
      return [
        'How does typing speed relate to cognitive processing?',
        'What makes some people naturally faster typists?',
        'How do different keyboard layouts affect typing patterns?'
      ];
    }
  }
}

export default new XaiService();
