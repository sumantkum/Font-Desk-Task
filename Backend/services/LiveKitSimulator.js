class LiveKitSimulator {
  constructor() {
    this.connected = true;
    this.activeCalls = new Map();
  }

  async simulateIncomingCall(callerId, question) {
    const callSid = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log(`📞 INCOMING CALL from ${callerId}`);
    console.log(`   Question: "${question}"`);
    console.log(`   Call SID: ${callSid}`);
    console.log(`   Timestamp: ${new Date().toISOString()}`);
    
    // Store call session
    this.activeCalls.set(callSid, {
      callSid,
      callerId,
      question,
      startTime: new Date(),
      status: 'active'
    });
    
    return {
      callSid,
      callerId,
      question,
      timestamp: new Date()
    };
  }

  async simulateVoiceResponse(callSid, message) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`🗣️ AI Voice Response to ${call.callerId}:`);
    console.log(`   Call SID: ${callSid}`);
    console.log(`   Message: "${message}"`);
    console.log(`   Duration: ${this.getCallDuration(call.startTime)} seconds`);
    
    // Update call with response
    call.lastResponse = message;
    call.responseTime = new Date();
    
    return { 
      success: true,
      callSid,
      messageLength: message.length,
      timestamp: new Date()
    };
  }

  async simulateCallTransfer(callSid) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`🔄 Transferring call to supervisor:`);
    console.log(`   Call SID: ${callSid}`);
    console.log(`   Caller: ${call.callerId}`);
    console.log(`   Question: "${call.question}"`);
    
    call.status = 'transferred';
    call.transferTime = new Date();
    
    return { 
      success: true, 
      status: 'transferred',
      callSid,
      timestamp: new Date()
    };
  }

  async endCall(callSid) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    const duration = this.getCallDuration(call.startTime);
    
    console.log(`📞 Ending call ${callSid}`);
    console.log(`   Caller: ${call.callerId}`);
    console.log(`   Duration: ${duration} seconds`);
    console.log(`   Status: ${call.status}`);
    console.log(`   End Time: ${new Date().toISOString()}`);
    
    // Remove from active calls
    this.activeCalls.delete(callSid);
    
    return { 
      success: true,
      callSid,
      duration,
      endTime: new Date()
    };
  }

  async simulateCallHold(callSid, durationMs = 30000) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`⏸️ Putting call on hold: ${callSid}`);
    console.log(`   Duration: ${durationMs}ms`);
    console.log(`   Caller: ${call.callerId}`);
    
    call.status = 'on_hold';
    call.holdStartTime = new Date();
    
    // Simulate hold duration
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { 
      success: true,
      callSid,
      status: 'on_hold',
      holdDuration: durationMs
    };
  }

  async simulateCallResume(callSid) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`▶️ Resuming call: ${callSid}`);
    console.log(`   Caller: ${call.callerId}`);
    
    call.status = 'active';
    call.holdEndTime = new Date();
    
    if (call.holdStartTime) {
      const holdDuration = this.getCallDuration(call.holdStartTime);
      console.log(`   Hold Duration: ${holdDuration} seconds`);
    }
    
    return { 
      success: true,
      callSid,
      status: 'active'
    };
  }

  getCallDuration(startTime) {
    return Math.floor((new Date() - startTime) / 1000);
  }

  getActiveCalls() {
    return Array.from(this.activeCalls.values());
  }

  getCallStats() {
    const calls = this.getActiveCalls();
    return {
      totalActiveCalls: calls.length,
      callsByStatus: calls.reduce((acc, call) => {
        acc[call.status] = (acc[call.status] || 0) + 1;
        return acc;
      }, {}),
      averageCallDuration: calls.length > 0 
        ? calls.reduce((sum, call) => sum + this.getCallDuration(call.startTime), 0) / calls.length
        : 0
    };
  }

  async simulateSupervisorJoin(callSid, supervisorId = 'supervisor_001') {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`👨‍💼 Supervisor ${supervisorId} joining call:`);
    console.log(`   Call SID: ${callSid}`);
    console.log(`   Caller: ${call.callerId}`);
    console.log(`   Question: "${call.question}"`);
    
    call.supervisorId = supervisorId;
    call.supervisorJoinTime = new Date();
    call.status = 'supervisor_joined';
    
    return { 
      success: true,
      callSid,
      supervisorId,
      joinTime: new Date()
    };
  }

  async simulateLiveResolution(callSid, resolution) {
    if (!this.activeCalls.has(callSid)) {
      throw new Error(`Call ${callSid} not found`);
    }

    const call = this.activeCalls.get(callSid);
    
    console.log(`✅ Live call resolution:`);
    console.log(`   Call SID: ${callSid}`);
    console.log(`   Caller: ${call.callerId}`);
    console.log(`   Resolution: "${resolution}"`);
    console.log(`   Supervisor: ${call.supervisorId || 'unknown'}`);
    
    call.resolution = resolution;
    call.resolutionTime = new Date();
    call.status = 'resolved_live';
    
    // End the call after resolution
    await this.endCall(callSid);
    
    return { 
      success: true,
      callSid,
      resolution,
      method: 'live_resolution'
    };
  }

  // For Phase 2 - simulate real-time call handling
  async simulateRealTimeCall(callerId, question, options = {}) {
    const {
      simulateHold = false,
      supervisorAvailable = false,
      resolutionDelay = 2000
    } = options;

    const callSession = await this.simulateIncomingCall(callerId, question);
    
    if (supervisorAvailable) {
      console.log(`🔄 Supervisor is available - offering live transfer...`);
      
      if (simulateHold) {
        await this.simulateCallHold(callSession.callSid);
        console.log(`⏳ Caller is on hold while connecting to supervisor...`);
        await new Promise(resolve => setTimeout(resolve, resolutionDelay));
        await this.simulateCallResume(callSession.callSid);
      }
      
      await this.simulateSupervisorJoin(callSession.callSid);
      
      const resolution = "I can help you with that right now! " + 
        "For your question about '" + question + "', here's what I can tell you...";
      
      const result = await this.simulateLiveResolution(callSession.callSid, resolution);
      
      return {
        ...result,
        handledBy: 'supervisor_live',
        transferSuccessful: true
      };
    } else {
      console.log(`📨 Supervisor not available - escalating via text workflow...`);
      await this.simulateVoiceResponse(
        callSession.callSid, 
        "Let me check with my supervisor and get back to you via text."
      );
      await this.endCall(callSession.callSid);
      
      return {
        handledBy: 'text_escalation',
        callSid: callSession.callSid,
        message: "Call ended, text escalation initiated"
      };
    }
  }
}

const liveKitSimulator = new LiveKitSimulator();
export default liveKitSimulator;