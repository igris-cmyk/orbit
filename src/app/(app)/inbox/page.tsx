'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mail, MessageCircle, Zap, Send, Sparkles, ChevronRight, Calendar, ClipboardList, AlertCircle, Target, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { getConversations, getMessages, sendMessage } from '@/app/actions/inbox';
import { useIntelligence } from '@/context/intelligence-context';
import { conversations as mockConversations } from '@/lib/mock-data';

// ---- Types ----
interface Message {
    id: string;
    conversationId: string;
    direction: 'inbound' | 'outbound';
    content: string;
    channel: 'email' | 'sms' | string | null;
    sentAt: string;
    isAutomated?: boolean;
}

interface Conversation {
    id: string;
    contactId: string;
    contactName: string;
    contactEmail: string | null;
    channel: string;
    lastMessage: string;
    lastMessageAt: string;
    unread: boolean;
}

// ---- AI Summarizer Logic ----
interface ConversationSummary {
    clientNeed: string;
    status: string;
    actionItems: string[];
    suggestedNextSteps: string[];
    sentiment: 'positive' | 'neutral' | 'concerned';
    urgency: 'low' | 'medium' | 'high';
}

function analyzeConversation(messages: Message[]): ConversationSummary {
    if (messages.length === 0) {
        return {
            clientNeed: 'Unknown',
            status: 'Empty',
            actionItems: ['Wait for incoming message'],
            suggestedNextSteps: ['Initiate contact'],
            sentiment: 'neutral',
            urgency: 'low'
        };
    }

    const allText = messages.map(m => m.content.toLowerCase()).join(' ');
    const inboundMessages = messages.filter(m => m.direction === 'inbound');
    const outboundMessages = messages.filter(m => m.direction === 'outbound');
    const lastMessage = messages[messages.length - 1];
    const hasAutomatedReplies = outboundMessages.some(m => m.isAutomated);

    // Detect service need
    let clientNeed = 'General inquiry';
    if (allText.includes('cleaning') || allText.includes('deep clean')) clientNeed = 'Deep Cleaning service requested';
    else if (allText.includes('hvac') || allText.includes('maintenance')) clientNeed = 'HVAC Maintenance service needed';
    else if (allText.includes('plumb') || allText.includes('leak') || allText.includes('faucet')) clientNeed = 'Plumbing Repair — leaking faucet';
    else if (allText.includes('electric') || allText.includes('inspection')) clientNeed = 'Electrical Inspection requested';
    else if (allText.includes('feedback') || allText.includes('experience')) clientNeed = 'Post-service feedback follow-up';

    // Detect status
    let status = 'Open';
    if (allText.includes('confirmed') || allText.includes('booking is confirmed')) status = 'Booking confirmed';
    else if (allText.includes('submitted') || allText.includes('form submitted') || allText.includes('intake form')) status = 'Form received — awaiting service';
    else if (lastMessage.direction === 'inbound') status = 'Awaiting your reply';
    else if (lastMessage.direction === 'outbound' && hasAutomatedReplies) status = 'Automated reply sent — monitor for response';

    // Build action items
    const actionItems: string[] = [];
    if (lastMessage.direction === 'inbound') actionItems.push('Read and respond to unread message');
    if (allText.includes('reminder') || allText.includes('2 hours before')) actionItems.push('Verify reminder is scheduled');
    if (allText.includes('form') || allText.includes('intake')) actionItems.push('Check form submission status');
    if (allText.includes('question') || allText.includes('?')) actionItems.push('Address client question');
    if (actionItems.length === 0) actionItems.push('No immediate actions required');

    // Suggested next steps
    const suggestedNextSteps: string[] = [];
    if (allText.includes('book') || allText.includes('appointment')) {
        suggestedNextSteps.push('Send pre-service preparation checklist');
        suggestedNextSteps.push('Confirm staff assignment for appointment');
    }
    if (allText.includes('confirm')) {
        suggestedNextSteps.push('Schedule 2-hour pre-appointment reminder');
    }
    if (lastMessage.direction === 'inbound' && lastMessage.content.includes('?')) {
        suggestedNextSteps.push('Provide a detailed answer to client\'s question');
    }
    if (allText.includes('feedback') || allText.includes('survey')) {
        suggestedNextSteps.push('Send feedback survey if not already sent');
    }
    if (suggestedNextSteps.length === 0) {
        suggestedNextSteps.push('Monitor conversation for new activity');
    }

    // Sentiment
    let sentiment: 'positive' | 'neutral' | 'concerned' = 'neutral';
    if (allText.includes('looking forward') || allText.includes('perfect') || allText.includes('thanks') || allText.includes('great')) sentiment = 'positive';
    if (allText.includes('urgent') || allText.includes('asap') || allText.includes('problem') || allText.includes('issue')) sentiment = 'concerned';

    // Urgency
    let urgency: 'low' | 'medium' | 'high' = 'low';
    if (lastMessage.direction === 'inbound') urgency = 'medium';
    if (allText.includes('urgent') || allText.includes('asap') || allText.includes('emergency')) urgency = 'high';
    if (lastMessage.content.includes('?')) urgency = 'medium';

    return { clientNeed, status, actionItems, suggestedNextSteps, sentiment, urgency };
}

// ---- Components ----
function ConversationItem({ conv, isSelected, onClick }: { conv: Conversation; isSelected: boolean; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-b border-white/[0.04]',
                isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
            )}
        >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-semibold text-primary-light">
                    {conv.contactName.split(' ').map(n => n[0]).join('')}
                </span>
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                    <p className={cn('text-sm font-medium truncate', conv.unread ? 'text-text-primary' : 'text-text-secondary')}>
                        {conv.contactName}
                    </p>
                    <span className="text-[10px] text-text-muted flex-shrink-0 ml-2">
                        {new Date(conv.lastMessageAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                    {conv.channel === 'sms' ? (
                        <MessageCircle className="w-3 h-3 text-text-muted flex-shrink-0" />
                    ) : (
                        <Mail className="w-3 h-3 text-text-muted flex-shrink-0" />
                    )}
                    <p className="text-xs text-text-muted truncate">{conv.lastMessage}</p>
                </div>
            </div>
            {conv.unread && (
                <div className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />
            )}
        </button>
    );
}

function MessageBubble({ message }: { message: Message }) {
    const isOutbound = message.direction === 'outbound';
    return (
        <div className={cn('flex', isOutbound ? 'justify-end' : 'justify-start')}>
            <div className={cn(
                'max-w-[70%] rounded-2xl px-4 py-3',
                isOutbound
                    ? 'bg-gradient-to-r from-primary/20 to-accent-violet/20 border border-primary/10'
                    : 'glass'
            )}>
                <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{message.content}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-[10px] text-text-muted">
                        {new Date(message.sentAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                    {message.isAutomated && (
                        <span className="flex items-center gap-0.5 text-[10px] text-primary-light">
                            <Zap className="w-2.5 h-2.5" /> Auto
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

// ---- AI Summary Panel ----
function AISummaryPanel({ summary, contactName, messageCount }: { summary: ConversationSummary; contactName: string; messageCount: { inbound: number, outbound: number } }) {
    const sentimentConfig = {
        positive: { label: 'Positive', color: 'text-success', bg: 'bg-success/10' },
        neutral: { label: 'Neutral', color: 'text-text-muted', bg: 'bg-white/[0.04]' },
        concerned: { label: 'Concerned', color: 'text-warning', bg: 'bg-warning/10' },
    };
    const urgencyConfig = {
        low: { label: 'Low', color: 'text-success' },
        medium: { label: 'Medium', color: 'text-warning' },
        high: { label: 'High', color: 'text-error' },
    };
    const sc = sentimentConfig[summary.sentiment];
    const uc = urgencyConfig[summary.urgency];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="w-[320px] border-l border-white/[0.06] flex flex-col overflow-y-auto"
        >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary/20 to-accent-violet/20 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-primary-light" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-text-primary">AI Summary</p>
                        <p className="text-[10px] text-text-muted">{contactName}</p>
                    </div>
                </div>
            </div>

            <div className="p-5 space-y-5">
                {/* Badges */}
                <div className="flex items-center gap-2">
                    <span className={cn('text-[10px] font-semibold px-2 py-1 rounded-full', sc.bg, sc.color)}>
                        {sc.label}
                    </span>
                    <span className={cn('text-[10px] font-semibold px-2 py-1 rounded-full bg-white/[0.04]', uc.color)}>
                        Urgency: {uc.label}
                    </span>
                </div>

                {/* Client Need */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Target className="w-3.5 h-3.5 text-primary-light" />
                        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider">Client Need</p>
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed">{summary.clientNeed}</p>
                </div>

                {/* Status */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-3.5 h-3.5 text-primary-light" />
                        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider">Status</p>
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed">{summary.status}</p>
                </div>

                {/* Action Items */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <ClipboardList className="w-3.5 h-3.5 text-primary-light" />
                        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider">Action Items</p>
                    </div>
                    <div className="space-y-1.5">
                        {summary.actionItems.map((item, i) => (
                            <div key={i} className="flex items-start gap-2">
                                <ChevronRight className="w-3 h-3 text-text-muted mt-1 flex-shrink-0" />
                                <p className="text-sm text-text-secondary leading-relaxed">{item}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Suggested Next Steps */}
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-3.5 h-3.5 text-primary-light" />
                        <p className="text-xs font-semibold text-text-primary uppercase tracking-wider">Next Steps</p>
                    </div>
                    <div className="space-y-2">
                        {summary.suggestedNextSteps.map((step, i) => (
                            <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                                <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-[10px] font-bold text-primary-light">{i + 1}</span>
                                </div>
                                <p className="text-xs text-text-secondary leading-relaxed">{step}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Message Stats */}
                <div className="pt-3 border-t border-white/[0.06]">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="text-center p-2.5 rounded-xl bg-white/[0.02]">
                            <p className="text-lg font-bold text-text-primary font-mono">
                                {messageCount.inbound}
                            </p>
                            <p className="text-[10px] text-text-muted">Inbound</p>
                        </div>
                        <div className="text-center p-2.5 rounded-xl bg-white/[0.02]">
                            <p className="text-lg font-bold text-text-primary font-mono">
                                {messageCount.outbound}
                            </p>
                            <p className="text-[10px] text-text-muted">Outbound</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// ---- Main Page ----
export default function InboxPage() {
    const [convList, setConvList] = useState<Conversation[]>([]);
    const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSummary, setShowSummary] = useState(true);
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const { isDemoMode } = useIntelligence();

    // Initial Fetch
    useEffect(() => {
        async function load() {
            if (isDemoMode) {
                setConvList(mockConversations as any);
                if (mockConversations.length > 0) {
                    setSelectedConv(mockConversations[0] as any);
                }
            } else {
                const list = await getConversations();
                setConvList(list);
                if (list.length > 0) {
                    setSelectedConv(list[0]);
                }
            }
            setIsLoading(false);
        }
        load();
    }, [isDemoMode]);

    // Fetch Messages when conversation changes
    useEffect(() => {
        if (!selectedConv) return;
        async function loadMsgs() {
            if (isDemoMode) {
                const mockConv = mockConversations.find(c => c.id === selectedConv!.id);
                if (mockConv) {
                    setMessages(mockConv.messages as any);
                }
            } else {
                const msgs = await getMessages(selectedConv!.id);
                setMessages(msgs as any);
            }
        }
        loadMsgs();

        // Optional: Poll for new messages every 5 seconds
        if (!isDemoMode) {
            const interval = setInterval(loadMsgs, 5000);
            return () => clearInterval(interval);
        }
    }, [selectedConv, isDemoMode]);

    const handleSendMessage = async () => {
        if (!selectedConv || !newMessage.trim() || isSending) return;
        setIsSending(true);
        try {
            const tempId = `temp-${Date.now()}`;
            const msgContent = newMessage;
            setNewMessage('');

            // Optimistic update
            const optimisticMsg: Message = {
                id: tempId,
                conversationId: selectedConv.id,
                direction: 'outbound' as any,
                content: msgContent,
                channel: selectedConv.channel,
                sentAt: new Date().toISOString()
            };
            setMessages(prev => [...prev, optimisticMsg]);

            if (isDemoMode) {
                // Simulate network delay
                await new Promise(resolve => setTimeout(resolve, 800));
                // In demo mode, we just keep the optimistic update
            } else {
                await sendMessage(selectedConv.id, msgContent);
                // Refresh list to update last message/timestamp
                const updatedList = await getConversations();
                setConvList(updatedList);
            }
        } catch (error) {
            console.error('Send failed:', error);
            alert('Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const filtered = convList.filter(c =>
        c.contactName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const summary = useMemo(() => analyzeConversation(messages), [messages]);
    const messageCount = useMemo(() => ({
        inbound: messages.filter(m => m.direction === 'inbound').length,
        outbound: messages.filter(m => m.direction === 'outbound').length
    }), [messages]);

    if (isLoading) {
        return <AppShell title="Inbox" subtitle="Loading..."><div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></AppShell>;
    }

    return (
        <AppShell title="Inbox" subtitle={`${convList.length} conversations`}>
            <div className="flex h-[calc(100vh-8rem)] rounded-2xl overflow-hidden glass border border-white/[0.06]">
                {/* Conversation List */}
                <div className="w-[340px] border-r border-white/[0.06] flex flex-col">
                    <div className="p-3 border-b border-white/[0.06]">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search conversations..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/[0.03] rounded-xl pl-9 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted border border-white/[0.06] focus:border-primary/30 focus:outline-none transition-colors"
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        {filtered.map(conv => (
                            <ConversationItem
                                key={conv.id}
                                conv={conv}
                                isSelected={selectedConv?.id === conv.id}
                                onClick={() => setSelectedConv(conv)}
                            />
                        ))}
                        {filtered.length === 0 && (
                            <div className="p-8 text-center text-text-muted text-xs">
                                No conversations found
                            </div>
                        )}
                    </div>
                </div>

                {/* Message Thread */}
                {selectedConv ? (
                    <div className="flex-1 flex flex-col">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent-violet/20 border border-white/[0.08] flex items-center justify-center">
                                    <span className="text-sm font-semibold text-primary-light">
                                        {selectedConv.contactName.split(' ').map(n => n[0]).join('')}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary">{selectedConv.contactName}</p>
                                    <p className="text-xs text-text-muted">{selectedConv.contactEmail} · {selectedConv.channel.toUpperCase()}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowSummary(!showSummary)}
                                className={cn(
                                    'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all border',
                                    showSummary
                                        ? 'bg-primary/10 border-primary/30 text-primary-light'
                                        : 'border-white/[0.06] text-text-muted hover:text-text-primary hover:bg-white/[0.04]'
                                )}
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                AI Summary
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 flex flex-col">
                            {messages.map((message) => (
                                <motion.div
                                    key={message.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <MessageBubble message={message} />
                                </motion.div>
                            ))}
                            <div className="h-2" />
                        </div>

                        {/* Compose */}
                        <div className="p-4 border-t border-white/[0.06]">
                            <form 
                                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                                className="flex items-center gap-3"
                            >
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    disabled={isSending}
                                    className="flex-1 bg-white/[0.03] rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted border border-white/[0.06] focus:border-primary/30 focus:outline-none transition-colors"
                                />
                                <button 
                                    type="submit"
                                    disabled={isSending || !newMessage.trim()}
                                    className="p-3 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow disabled:opacity-50"
                                >
                                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                </button>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-text-muted text-sm italic">
                        Select a conversation to start messaging
                    </div>
                )}

                {/* AI Summary Panel */}
                <AnimatePresence>
                    {showSummary && selectedConv && (
                        <AISummaryPanel 
                            summary={summary} 
                            contactName={selectedConv.contactName} 
                            messageCount={messageCount}
                        />
                    )}
                </AnimatePresence>
            </div>
        </AppShell>
    );
}
