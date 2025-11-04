import React, { useState } from 'react';
import type { EventPlan, SafetyAnalysis, ChatMessage } from '../types';
import { generateInvitationMessage } from '../services/geminiService';
import { UsersIcon, MenuIcon, MusicIcon, SparklesIcon, ShoppingCartIcon, ClockIcon, PaintBrushIcon, ShieldCheckIcon, ThumbsUpIcon, TipsIcon, SendIcon, EnvelopeIcon } from './IconComponents';
import { LoadingSpinner } from './LoadingSpinner';

// Internal component to display the detailed event plan from the AI
const ModelResponseDisplay: React.FC<{ plan: EventPlan; safetyAnalysis: SafetyAnalysis | null; isSafetyLoading: boolean; }> = ({ plan, safetyAnalysis, isSafetyLoading }) => {
  const [activeTab, setActiveTab] = useState('details');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const [invitationText, setInvitationText] = useState<string | null>(null);
  const [isInvitationLoading, setIsInvitationLoading] = useState(false);
  const [invitationError, setInvitationError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCheckItem = (item: string) => {
      setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const handleGenerateInvitation = async () => {
    setIsInvitationLoading(true);
    setInvitationError(null);
    try {
        const text = await generateInvitationMessage(plan);
        setInvitationText(text);
    } catch (err) {
        setInvitationError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsInvitationLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (invitationText) {
        navigator.clipboard.writeText(invitationText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const TabButton: React.FC<{ isActive: boolean; onClick: () => void; children: React.ReactNode; }> = ({ isActive, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-1 -mb-px ${isActive ? 'bg-white border-b-white border-t border-x border-brand-secondary/50 text-brand-primary' : 'bg-transparent text-brand-text/60 hover:bg-brand-secondary/50'}`}
        role="tab"
        aria-selected={isActive}
    >
        {children}
    </button>
  );

  const SafetyIndicator: React.FC<{ loading: boolean; analysis: SafetyAnalysis | null }> = ({ loading, analysis }) => {
    if (loading) {
        return <div className="ml-2 w-3 h-3 border-2 border-gray-300 border-t-brand-primary rounded-full animate-spin"></div>;
    }
    if (!analysis) return null;

    const colorClasses = {
        Low: 'bg-green-500',
        Medium: 'bg-yellow-500',
        High: 'bg-red-500',
    };
    return <span className={`ml-2 w-2.5 h-2.5 rounded-full ${colorClasses[analysis.overallRiskLevel]}`}></span>;
  };

  const Section: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode; className?: string }> = ({ icon, title, children, className = '' }) => (
    <div className={`flex flex-col md:flex-row ${className}`}>
      <div className="flex items-start md:w-2/5">
         <div className="bg-brand-secondary p-2 rounded-full text-brand-primary mt-1">
            {icon}
          </div>
          <h3 className="text-lg font-semibold ml-3 text-brand-text">{title}</h3>
      </div>
      <div className="text-brand-text/90 md:w-3/5 mt-2 md:mt-0 md:pl-4">{children}</div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl ">
      <div className="p-6 text-center border-b border-brand-secondary">
        <h2 className="text-3xl font-bold text-brand-primary mb-2">{plan.title}</h2>
        <p className="text-md text-brand-text/80 max-w-3xl mx-auto">{plan.description}</p>
      </div>

      <div className="border-b border-brand-secondary px-4">
          <nav className="-mb-px flex space-x-2" aria-label="Tabs" role="tablist">
              <TabButton isActive={activeTab === 'details'} onClick={() => setActiveTab('details')}>Details</TabButton>
              <TabButton isActive={activeTab === 'plan'} onClick={() => setActiveTab('plan')}>Plan</TabButton>
              <TabButton isActive={activeTab === 'vibe'} onClick={() => setActiveTab('vibe')}>Vibe</TabButton>
              <TabButton isActive={activeTab === 'invitation'} onClick={() => setActiveTab('invitation')}>Invitation</TabButton>
              <TabButton isActive={activeTab === 'safety'} onClick={() => setActiveTab('safety')}>
                  <div className="flex items-center">
                      Safety
                      <SafetyIndicator loading={isSafetyLoading} analysis={safetyAnalysis} />
                  </div>
              </TabButton>
          </nav>
      </div>
      
      <div className="p-6">
        {activeTab === 'details' && (
          <div role="tabpanel" className="space-y-6 animate-fade-in">
             <Section icon={<UsersIcon />} title="Guests"><p>{plan.guestCount.min} - {plan.guestCount.max} people</p></Section>
            <Section icon={<MenuIcon />} title="Menu Suggestions">
              <ul className="list-disc list-inside space-y-1">
                  {plan.menuSuggestions.map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </Section>
          </div>
        )}
         {activeTab === 'plan' && (
           <div role="tabpanel" className="space-y-6 animate-fade-in">
              <Section icon={<ClockIcon />} title="Schedule">
                <ul className="space-y-2">
                  {plan.schedule.map((item, index) => (
                    <li key={index} className="flex items-baseline"><span className="font-bold w-20">{item.time}</span><span>{item.activity}</span></li>
                  ))}
                </ul>
              </Section>
               <Section icon={<ShoppingCartIcon />} title="Shopping List">
                <ul className="space-y-1">
                    {plan.shoppingList.map((item, index) => (
                    <li key={index} className="flex items-center">
                        <input type="checkbox" id={`item-${index}`} checked={!!checkedItems[item]} onChange={() => handleCheckItem(item)} className="h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary" />
                        <label htmlFor={`item-${index}`} className={`ml-2 ${checkedItems[item] ? 'line-through text-gray-500' : ''}`}>{item}</label>
                    </li>
                    ))}
                </ul>
            </Section>
           </div>
        )}
        {activeTab === 'vibe' && (
            <div role="tabpanel" className="space-y-6 animate-fade-in">
                <Section icon={<MusicIcon />} title="Playlist Vibe"><p>{plan.playlistTheme}</p></Section>
                <Section icon={<PaintBrushIcon />} title="Decor Theme"><p>{plan.decorTheme}</p></Section>
                <Section icon={<SparklesIcon />} title="Icebreakers">
                    <ul className="space-y-2">
                        {plan.icebreakers.map((item, index) => (
                        <li key={index} className="p-2 bg-brand-bg rounded-lg border border-brand-secondary text-sm italic">"{item}"</li>
                        ))}
                    </ul>
                </Section>
            </div>
        )}
        {activeTab === 'invitation' && (
            <div role="tabpanel" className="space-y-6 animate-fade-in">
              <Section icon={<EnvelopeIcon />} title="Invitation Assistant">
                <div className="w-full">
                  {!invitationText && !isInvitationLoading && (
                    <>
                      <p className="text-sm mb-4">Ready to reach out? Let Hearth draft a friendly invitation for you.</p>
                      <button onClick={handleGenerateInvitation} className="px-4 py-2 bg-brand-primary text-white font-semibold rounded-lg hover:bg-brand-primary-hover transition-colors">
                        Draft Invitation
                      </button>
                    </>
                  )}
                  {isInvitationLoading && (
                    <div className="flex items-center gap-2">
                        <LoadingSpinner />
                        <span>Crafting the perfect words...</span>
                    </div>
                  )}
                  {invitationError && <p className="text-red-600">Error: {invitationError}</p>}
                  {invitationText && (
                    <div className="space-y-4">
                       <blockquote className="p-4 bg-brand-bg border-l-4 border-brand-primary text-brand-text/90 rounded-r-lg whitespace-pre-wrap">
                            {invitationText}
                        </blockquote>
                        <div className="flex gap-2">
                            <button onClick={handleCopyToClipboard} className="px-4 py-2 bg-brand-accent text-brand-text font-semibold rounded-lg hover:brightness-105 transition-all">
                                {copied ? 'Copied!' : 'Copy Text'}
                            </button>
                             <button onClick={handleGenerateInvitation} className="px-4 py-2 bg-brand-secondary text-brand-text/80 font-semibold rounded-lg hover:bg-brand-secondary/80 transition-colors">
                                Regenerate
                            </button>
                        </div>
                    </div>
                  )}
                </div>
              </Section>
            </div>
        )}
        {activeTab === 'safety' && (
            <div role="tabpanel" className="space-y-6 animate-fade-in">
                <Section icon={<ShieldCheckIcon />} title="AI Safety Co-Pilot">
                    {isSafetyLoading && <p>Analyzing your plan...</p>}
                    {!isSafetyLoading && !safetyAnalysis && <p>Safety analysis unavailable.</p>}
                    {safetyAnalysis && (
                        <div>
                             <div className={`p-2 rounded-lg text-sm flex items-center ${
                                {Low: 'bg-green-100 text-green-800', Medium: 'bg-yellow-100 text-yellow-800', High: 'bg-red-100 text-red-800'}[safetyAnalysis.overallRiskLevel]
                             }`}>
                                <span className="font-bold">Vibe Check:</span>
                                <span className="ml-2">{safetyAnalysis.overallRiskLevel} Risk</span>
                            </div>
                        </div>
                    )}
                </Section>
                {safetyAnalysis && ( <>
                        <Section icon={<TipsIcon />} title="Friendly Tips">
                            <ul className="list-disc list-inside space-y-1 text-sm">{safetyAnalysis.safetyTips.map((tip, index) => (<li key={index}>{tip}</li>))}</ul>
                        </Section>
                        <Section icon={<ThumbsUpIcon />} title="What's Great">
                            <ul className="list-disc list-inside space-y-1 text-sm">{safetyAnalysis.positiveReinforcements.map((praise, index) => (<li key={index}>{praise}</li>))}</ul>
                        </Section>
                </>)}
            </div>
        )}
      </div>
    </div>
  );
};


// Main chat component
interface AIHostChatProps {
    messages: ChatMessage[];
    isLoading: boolean;
    onSendMessage: (prompt: string) => void;
    safetyAnalysis: SafetyAnalysis | null;
    isSafetyLoading: boolean;
}

export const AIHostChat: React.FC<AIHostChatProps> = ({ messages, isLoading, onSendMessage, safetyAnalysis, isSafetyLoading }) => {
    const [input, setInput] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input);
            setInput('');
        }
    };
    
    return (
        <div className="w-full">
            <div className="space-y-6">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end animate-slide-in-right' : 'justify-start animate-slide-in-left'}`}>
                        {msg.role === 'model' && <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-xl shadow-md">🔥</div>}
                        
                        <div className={`max-w-xl rounded-2xl p-4 shadow-md ${msg.role === 'user' ? 'bg-brand-primary text-white' : 'bg-white border border-brand-secondary'}`}>
                           {msg.role === 'user' && typeof msg.content === 'string' && <p>{msg.content}</p>}
                           {msg.role === 'model' && msg.content && typeof msg.content === 'object' && <ModelResponseDisplay plan={msg.content} safetyAnalysis={safetyAnalysis} isSafetyLoading={isSafetyLoading} />}
                           {msg.role === 'model' && !msg.content && (
                               <div className="flex items-center gap-2 text-brand-text/80">
                                   <LoadingSpinner />
                                   <span>Hearth is thinking...</span>
                               </div>
                           )}
                        </div>

                         {msg.role === 'user' && <div className="w-10 h-10 rounded-full bg-brand-accent flex items-center justify-center text-xl shadow-md">👤</div>}
                    </div>
                ))}
            </div>

            <div className="sticky bottom-4 mt-8">
                 <form onSubmit={handleSubmit} className="flex gap-2 p-2 bg-white/80 backdrop-blur-md rounded-xl shadow-lg border border-brand-secondary">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask for changes... (e.g., 'make it vegetarian')"
                      className="flex-grow p-3 bg-transparent rounded-lg focus:outline-none"
                      disabled={isLoading}
                    />
                    <button
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      className="p-3 bg-brand-primary text-white rounded-lg hover:bg-brand-primary-hover disabled:bg-gray-300 transition-colors"
                      aria-label="Send message"
                    >
                      <SendIcon />
                    </button>
                </form>
            </div>
        </div>
    );
};
