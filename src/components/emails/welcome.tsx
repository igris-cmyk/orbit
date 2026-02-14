import * as React from 'react';

interface WelcomeEmailProps {
    name: string;
    businessName: string;
}

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({
    name,
    businessName,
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
                background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                padding: '40px 40px',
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
                }}>Welcome to Orbit</h1>
            </div>

            {/* Content */}
            <div style={{ padding: '40px' }}>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    Hi {name},
                </p>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    Welcome to the Orbit family! We're thrilled to have <strong>{businessName}</strong> on board.
                </p>
                <p style={{ fontSize: '16px', lineHeight: '24px', marginBottom: '24px' }}>
                    Orbit is designed to help you run your service business with calm and precision. From bookings to inventory, everything is now in one place.
                </p>
                
                <div style={{
                    padding: '24px',
                    backgroundColor: '#f3f4f6',
                    borderRadius: '12px',
                    marginBottom: '24px'
                }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#4b5563', textTransform: 'uppercase' as const, letterSpacing: '0.05em' }}>Next Steps</h3>
                    <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', color: '#374151', lineHeight: '20px' }}>
                        <li style={{ marginBottom: '8px' }}>Explore your dashboard</li>
                        <li style={{ marginBottom: '8px' }}>Invite your staff members</li>
                        <li>Connect your communication channels</li>
                    </ul>
                </div>

                <a href="https://orbit.app/dashboard" style={{
                    display: 'inline-block',
                    backgroundColor: '#7c3aed',
                    color: '#ffffff',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    textAlign: 'center' as const
                }}>
                    Go to Dashboard
                </a>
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
