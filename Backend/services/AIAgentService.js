import { v4 as uuidv4 } from 'uuid';
import HelpRequest from '../models/HelpRequest.js';
import KnowledgeBase from '../models/KnowledgeBase.js';
import LiveKitSimulator from './LiveKitSimulator.js';

class AIAgentService {
  constructor() {
    this.initialKnowledge = [
      {
        question: "what are your hours",
        answer: "We're open from 9 AM to 7 PM Monday through Saturday, and 10 AM to 5 PM on Sunday.",
        source: "initial",
        tags: ["hours", "schedule"]
      },
      {
        question: "do you take walk ins",
        answer: "Yes, we accept walk-ins based on availability, but we recommend booking an appointment to guarantee your spot.",
        source: "initial",
        tags: ["appointments", "walk-in"]
      },
      {
        question: "how much is a haircut",
        answer: "Our haircuts start at $45 for women and $35 for men. Premium services may vary.",
        source: "initial",
        tags: ["pricing", "haircut"]
      },
      {
        question: "do you offer coloring services",
        answer: "Yes, we offer a full range of coloring services including highlights, balayage, and full color.",
        source: "initial",
        tags: ["services", "coloring"]
      }
    ];
    
    this.initializeKnowledgeBase();
  }

  async initializeKnowledgeBase() {
    try {
      const operations = this.initialKnowledge.map(item => 
        KnowledgeBase.findOneAndUpdate(
          { normalizedQuestion: item.question.toLowerCase() },
          { ...item, isActive: true },
          { upsert: true, new: true }
        )
      );
      
      await Promise.all(operations);
      console.log('Initial knowledge base populated');
    } catch (error) {
      console.error('Error initializing knowledge base:', error);
    }
  }

  async handleLiveKitCall(callerId, question) {
    if (!callerId || !question) {
      throw new Error('Caller ID and question are required');
    }

    try {
      const callSession = await LiveKitSimulator.simulateIncomingCall(callerId, question);
      
      const knowledge = await this.findInKnowledgeBase(question);
      
      if (knowledge && knowledge.confidence > 0.8) {
        await knowledge.incrementUsage();
        
        await LiveKitSimulator.simulateVoiceResponse(callSession.callSid, knowledge.answer);
        await LiveKitSimulator.endCall(callSession.callSid);
        
        return {
          handled: true,
          response: knowledge.answer,
          method: 'direct_response',
          callSid: callSession.callSid
        };
      } else {
        await LiveKitSimulator.simulateVoiceResponse(
          callSession.callSid, 
          "Let me check with my supervisor and get back to you."
        );
        await LiveKitSimulator.endCall(callSession.callSid);
        
        const helpRequest = await this.createHelpRequest(callerId, question);
        this.notifySupervisor(helpRequest);
        
        return {
          handled: false,
          response: "Escalated to supervisor",
          helpRequestId: helpRequest.requestId,
          method: 'escalation',
          callSid: callSession.callSid
        };
      }
    } catch (error) {
      console.error('Error handling LiveKit call:', error);
      throw error;
    }
  }

  async handleIncomingCall(callerId, question) {
    if (!callerId || !question) {
      throw new Error('Caller ID and question are required');
    }

    try {
      const knowledge = await this.findInKnowledgeBase(question);
      
      if (knowledge && knowledge.confidence > 0.8) {
        await knowledge.incrementUsage();
        
        return {
          knowsAnswer: true,
          response: knowledge.answer,
          confidence: knowledge.confidence,
          source: knowledge.source
        };
      }

      const helpRequest = await this.createHelpRequest(callerId, question);
      this.notifySupervisor(helpRequest);
      
      return {
        knowsAnswer: false,
        response: "Let me check with my supervisor and get back to you.",
        helpRequestId: helpRequest.requestId
      };
    } catch (error) {
      console.error('Error handling incoming call:', error);
      throw new Error('Failed to process incoming call');
    }
  }

  async findInKnowledgeBase(question) {
    const normalizedQuestion = question
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    let knowledge = await KnowledgeBase.findByQuestion(normalizedQuestion);
    if (knowledge) {
      return { ...knowledge.toObject(), confidence: 1.0 };
    }

    knowledge = await KnowledgeBase.findOne(
      {
        $text: { $search: question },
        isActive: true
      },
      { score: { $meta: "textScore" } }
    ).sort({ score: { $meta: "textScore" } });

    if (knowledge) {
      const confidence = Math.min(knowledge._doc.score / 10, 0.9);
      return { ...knowledge.toObject(), confidence };
    }

    return null;
  }

  async createHelpRequest(callerId, question) {
    const requestId = uuidv4();
    
    const helpRequest = new HelpRequest({
      requestId,
      question: question.trim(),
      callerId,
      metadata: {
        escalationReason: 'unknown_question'
      }
    });

    return await helpRequest.save();
  }

  notifySupervisor(helpRequest) {
    console.log(`📱 SUPERVISOR NOTIFICATION:`);
    console.log(`   Question: "${helpRequest.question}"`);
    console.log(`   Caller: ${helpRequest.callerId}`);
    console.log(`   Request ID: ${helpRequest.requestId}`);
    console.log(`   Timestamp: ${helpRequest.metadata.timestamp}`);
    
    this.simulateWebhook('supervisor_notification', {
      requestId: helpRequest.requestId,
      question: helpRequest.question,
      callerId: helpRequest.callerId,
      timestamp: new Date().toISOString()
    });
  }

  simulateWebhook(event, data) {
    console.log(`🌐 Webhook simulated: ${event}`, {
      ...data,
      simulated: true
    });
  }

  async handleSupervisorResponse(requestId, response) {
    if (!requestId || !response?.trim()) {
      throw new Error('Request ID and response are required');
    }

    const helpRequest = await HelpRequest.findOne({ requestId });
    
    if (!helpRequest) {
      throw new Error('Help request not found');
    }

    if (helpRequest.status !== 'pending') {
      throw new Error('Request has already been processed');
    }

    const trimmedResponse = response.trim();
    
    try {
      await helpRequest.markAsResolved(trimmedResponse);
      await this.learnFromSupervisor(helpRequest.question, trimmedResponse);
      this.notifyCaller(helpRequest.callerId, trimmedResponse);

      return helpRequest;
    } catch (error) {
      console.error('Error in supervisor response handling:', error);
      throw new Error('Failed to process supervisor response');
    }
  }

  async learnFromSupervisor(question, answer) {
    try {
      await KnowledgeBase.findOneAndUpdate(
        { normalizedQuestion: question.toLowerCase() },
        {
          question: question.trim(),
          answer: answer.trim(),
          source: 'learned',
          confidence: 1.0,
          isActive: true
        },
        { upsert: true, new: true }
      );
      
      console.log(`✅ Learned new knowledge: "${question}" -> "${answer}"`);
    } catch (error) {
      console.error('Error learning from supervisor:', error);
      throw new Error('Failed to update knowledge base');
    }
  }

  notifyCaller(callerId, response) {
    console.log(`📞 CALLER NOTIFICATION:`);
    console.log(`   To: ${callerId}`);
    console.log(`   Response: ${response}`);
    
    this.simulateWebhook('caller_notification', {
      callerId,
      response,
      timestamp: new Date().toISOString()
    });
  }

  async getPendingRequests() {
    return await HelpRequest.findPending();
  }

  async getKnowledgeBase() {
    return await KnowledgeBase.find({ isActive: true })
      .sort({ usageCount: -1, lastUsed: -1 })
      .limit(200);
  }

  async getRequestStats() {
    const stats = await HelpRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    return stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});
  }
}

const aiAgentService = new AIAgentService();
export default aiAgentService;