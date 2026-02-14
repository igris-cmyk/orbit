import * as React from 'react';

interface StaffInviteEmailProps {
    name: string;
    businessName: string;
    inviteUrl: string;
}

export const StaffInviteEmail: React.FC<StaffInviteEmailProps> = ({
    name,
    businessName,
    inviteUrl,
}) => (
    <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        backgroundColor: '#f9fafb',
        padding: '40px 20px',
        color: '#111827'
    }}>
        <div style={{
            maxWidth: '600px',
            margin: '0 auto',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}>
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 50%, #a855f7 100%)',
                padding: '40px',
                textAlign: 'center' as const
            }}>
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '48px',
                    height: '48px',
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: '12px',
                    marginBottom: '16px',
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: '#ffffff'
                }}>
                    O
                </div>
                <h1 style={{
                    color: '#ffffff',
                    margin: 0,
                    fontSize: '24px',
                    fontWeight: 800,
                    letterSpacing: '-0.025em'
                }}>You&apos;re Invited!</h1>
                <p style={{
                    color: 'rgba(255,255,255,0.8)',
                    margin: '8px 0 0 0',
                    fontSize: '14px'
                }}>Join {businessName} on Orbit</p>
            </div>

            {/* Content */}
            <div style={{ padding: '40px' }}>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    Hi {name},
                </p>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    You&apos;ve been invited to join <strong>{businessName}</strong> as a team member on Orbit — the unified operations platform for service businesses.
                </p>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    As a staff member, you&apos;ll be able to manage bookings, communicate with customers, track forms, and stay on top of your daily tasks.
                </p>

                <div style={{
                    padding: '24px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '12px',
                    marginBottom: '24px'
                }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#4b5563', textTransform: 'uppercase' as const, letterSpacing: '0.05em' }}>What you can do</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', color: '#374151', lineHeight: '24px' }}>
                        <li style={{ marginBottom: '4px' }}>📅 Manage bookings & appointments</li>
                        <li style={{ marginBottom: '4px' }}>💬 Reply to customer messages</li>
                        <li style={{ marginBottom: '4px' }}>📋 Track form completion</li>
                        <li>📦 View inventory status</li>
                    </ul>
                </div>

                <a href={inviteUrl} style={{
                    display: 'inline-block',
                    backgroundColor: '#7c3aed',
                    color: '#ffffff',
                    padding: '14px 28px',
                    borderRadius: '10px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    textAlign: 'center' as const,
                    fontSize: '16px'
                }}>
                    Set Up Your Account →
                </a>

                <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '16px' }}>
                    This link expires in 7 days. If you didn&apos;t expect this invitation, you can safely ignore this email.
                </p>
            </div>

            {/* Footer */}
            <div style={{
                padding: '20px 40px',
                borderTop: '1px solid #f3f4f6',
                textAlign: 'center' as const
            }}>
                <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
                    © 2026 Orbit. All rights reserved.
                </p>
            </div>
        </div>
    </div>
);
