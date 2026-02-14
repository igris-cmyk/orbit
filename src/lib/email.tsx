import { Resend } from 'resend';
import { WelcomeEmail } from '@/components/emails/welcome';
import { StaffInviteEmail } from '@/components/emails/staff-invite';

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

export async function sendStaffInviteEmail(email: string, name: string, businessName: string, inviteUrl: string) {
    console.log(`\n[EMAIL SERVICE] Staff Invitation Email`);
    console.log(`To: ${email}`);
    console.log(`Subject: You're invited to join ${businessName} on Orbit`);
    console.log(`Invite URL: ${inviteUrl}\n`);

    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 're_123456789') {
        console.log('Skipping email send: No valid Resend API key. Invite URL logged above.');
        return;
    }

    try {
        const { data, error } = await resend.emails.send({
            from: 'Orbit <team@orbit.app>',
            to: [email],
            subject: `You're invited to join ${businessName} on Orbit! 🎉`,
            react: <StaffInviteEmail name={name} businessName={businessName} inviteUrl={inviteUrl} />,
        });

        if (error) {
            return console.error('Error sending invite email:', error);
        }

        console.log('Invite email sent successfully:', data?.id);
    } catch (err) {
        console.error('Failed to send invite email:', err);
    }
}
