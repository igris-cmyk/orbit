'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, MessageCircle, Zap, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppShell } from '@/components/layout';
import { conversations, type Conversation, type Message } from '@/lib/mock-data';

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
                <p className="text-sm text-text-primary leading-relaxed">{message.content}</p>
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

export default function InboxPage() {
    const [selectedConv, setSelectedConv] = useState<Conversation>(conversations[0]);
    const [searchQuery, setSearchQuery] = useState('');

    const filtered = conversations.filter(c =>
        c.contactName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <AppShell title="Inbox" subtitle={`${conversations.length} conversations`}>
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
                                isSelected={selectedConv.id === conv.id}
                                onClick={() => setSelectedConv(conv)}
                            />
                        ))}
                    </div>
                </div>

                {/* Message Thread */}
                <div className="flex-1 flex flex-col">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-3">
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

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {selectedConv.messages.map((message) => (
                            <motion.div
                                key={message.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <MessageBubble message={message} />
                            </motion.div>
                        ))}
                    </div>

                    {/* Compose */}
                    <div className="p-4 border-t border-white/[0.06]">
                        <div className="flex items-center gap-3">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                className="flex-1 bg-white/[0.03] rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted border border-white/[0.06] focus:border-primary/30 focus:outline-none transition-colors"
                            />
                            <button className="p-3 rounded-xl bg-gradient-to-r from-primary to-accent-violet text-white hover:opacity-90 transition-all shadow-glow">
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
