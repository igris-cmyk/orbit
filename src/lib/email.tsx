import { Resend } from 'resend';
import { WelcomeEmail } from '@/components/emails/welcome';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string, businessName: string) {
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 're_123456789') {
        console.log('Skipping welcome email: No valid Resend API key found.');
        return;
    }

    try {
        const { data, error } = await resend.emails.send({
            from: 'Orbit <onboarding@orbit.app>',
            to: [email],
            subject: 'Welcome to Orbit! 🚀',
            react: <WelcomeEmail name={name} businessName={businessName} />,
        });

        if (error) {
            return console.error('Error sending welcome email:', error);
        }

        console.log('Welcome email sent successfully:', data?.id);
    } catch (err) {
        console.error('Failed to send welcome email:', err);
    }
}
