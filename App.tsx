import React, { useState, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { EventPlanner } from './components/EventPlanner';
import { LoadingSpinner } from './components/LoadingSpinner';
import { generateSafetyAnalysis } from './services/geminiService';
import type { EventPlan, SafetyAnalysis, ChatMessage } from './types';
import { MemoryMagic } from './components/MemoryMagic';
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { AIHostChat } from './components/AIHostChat';
import { TrustAndSafetyHub } from './components/TrustAndSafetyHub';

const App: React.FC = () => {
  const [isVerified, setIsVerified] = useState(false);
  const [safetyAnalysis, setSafetyAnalysis] = useState<SafetyAnalysis | null>(null);
  const [isSafetyLoading, setIsSafetyLoading] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatInstance = useRef<Chat | null>(null);

  useEffect(() => {
    // Scroll to the bottom of the chat view when new messages are added
    if (messages.length) {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages]);
  
  const handleStartChat = async (prompt: string, dynamics: string[], dietaryNeeds: string) => {
    setIsLoading(true);
    setError(null);
    setMessages([]);
    setSafetyAnalysis(null);

    let fullPrompt = `Event Idea: "${prompt}". Desired Social Chemistry: "${dynamics.join(', ')}".`;
    if (dietaryNeeds.trim()) {
        fullPrompt += ` Dietary Needs: "${dietaryNeeds}".`;
    }

    const userMessage: ChatMessage = { role: 'user', content: fullPrompt };
    setMessages([userMessage]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

      const eventPlanSchema = {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            guestCount: { type: Type.OBJECT, properties: { min: { type: Type.INTEGER }, max: { type: Type.INTEGER } } },
            menuSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            playlistTheme: { type: Type.STRING },
            icebreakers: { type: Type.ARRAY, items: { type: Type.STRING } },
            shoppingList: { type: Type.ARRAY, items: { type: Type.STRING } },
            schedule: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { time: { type: Type.STRING }, activity: { type: Type.STRING } } } },
            decorTheme: { type: Type.STRING },
          },
      };

      chatInstance.current = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: "You are 'Hearth', a friendly AI social event planner. Your goal is to help users plan small, high-trust gatherings. Based on the user's request, generate a comprehensive, creative, and thoughtful event plan. Your responses MUST ALWAYS be a JSON object that validates against the provided schema. In subsequent turns, if the user asks for a change, modify the previous JSON plan you generated and return the complete, updated JSON object. Crucially, you must also consider the desired 'Social Chemistry' of the group (e.g., introvert-friendly, high-energy) and tailor the plan's activities, guest count, and icebreakers to match this vibe. Additionally, you must accommodate any specified dietary needs in the menu suggestions and shopping list. Do not add any conversational text outside of the JSON object.",
          responseMimeType: "application/json",
          responseSchema: eventPlanSchema,
        },
      });

      const stream = await chatInstance.current.sendMessageStream({ message: fullPrompt });
      let accumulatedJson = "";
      
      setIsLoading(false);

      setMessages(prev => [...prev, { role: 'model', content: null }]);

      for await (const chunk of stream) {
        accumulatedJson += chunk.text;
        try {
          // Try to parse the partial JSON
          const parsedPlan = JSON.parse(accumulatedJson);
          setMessages(prev => {
              const newMessages = [...prev];
              newMessages[newMessages.length - 1] = { role: 'model', content: parsedPlan };
              return newMessages;
          });
        } catch (e) {
          // JSON is not yet complete, continue accumulating
        }
      }
      
      const finalPlan = JSON.parse(accumulatedJson) as EventPlan;

      // Trigger safety analysis in the background
      setIsSafetyLoading(true);
      try {
        const analysis = await generateSafetyAnalysis(finalPlan);
        setSafetyAnalysis(analysis);
      } catch (safetyErr) {
        console.error("Failed to generate safety analysis:", safetyErr);
      } finally {
        setIsSafetyLoading(false);
      }

    } catch (err) {
      setError(err instanceof Error ? `Failed to generate plan. ${err.message}` : 'An unknown error occurred.');
      setIsLoading(false);
    } 
  };
  
  const handleSendMessage = async (prompt: string) => {
    if (!chatInstance.current) return;
    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = { role: 'user', content: prompt };
    setMessages(prev => [...prev, userMessage]);

    try {
        const stream = await chatInstance.current.sendMessageStream({ message: prompt });
        let accumulatedJson = "";
        
        setIsLoading(false);
        setMessages(prev => [...prev, { role: 'model', content: null }]);

        for await (const chunk of stream) {
            accumulatedJson += chunk.text;
             try {
                const parsedPlan = JSON.parse(accumulatedJson);
                 setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { role: 'model', content: parsedPlan };
                    return newMessages;
                });
            } catch (e) {
                // JSON is not yet complete
            }
        }
    } catch (err) {
      setError(err instanceof Error ? `Failed to update plan. ${err.message}` : 'An unknown error occurred.');
      setIsLoading(false);
    }
  };
  
  const latestPlanMessage = messages.slice().reverse().find(msg => msg.role === 'model' && msg.content && typeof msg.content === 'object');
  const latestPlan = latestPlanMessage ? latestPlanMessage.content as EventPlan : null;


  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 flex flex-col items-center">
        <div className="w-full max-w-4xl space-y-12">
          {!isVerified ? (
            <TrustAndSafetyHub onVerify={() => setIsVerified(true)} />
          ) : messages.length === 0 ? (
            <EventPlanner onGeneratePlan={handleStartChat} isLoading={isLoading} isVerified={isVerified} />
          ) : null}

          {isLoading && messages.length === 0 && (
            <div className="mt-12 flex flex-col items-center justify-center text-center">
              <LoadingSpinner />
              <p className="mt-4 text-lg text-brand-text/80 animate-pulse">
                Hearth is warming up... crafting the perfect get-together for you.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-12 text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Oh no!</strong>
              <span className="block sm:inline ml-2">{error}</span>
            </div>
          )}

          {messages.length > 0 && (
            <AIHostChat
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
              safetyAnalysis={safetyAnalysis}
              isSafetyLoading={isSafetyLoading}
            />
          )}

          {latestPlan && !isLoading && (
            <MemoryMagic title={latestPlan.title} description={latestPlan.description} />
          )}

          {isVerified && !isLoading && messages.length === 0 && !error && (
             <div className="text-center mt-16 text-brand-text/60">
                <p className="text-xl">Let's create a memory.</p>
                <p>Describe your ideal gathering above to begin.</p>
            </div>
          )}
        </div>
      </main>
      <footer className="text-center p-4 text-sm text-brand-text/50 mt-12">
        <p>&copy; {new Date().getFullYear()} Hearth. Forging friendships, one gathering at a time.</p>
      </footer>
    </div>
  );
};

export default App;
