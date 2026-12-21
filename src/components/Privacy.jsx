import React from 'react';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '../config/legal';

export default function Privacy({ onBack }) {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted hover:text-fg transition-colors mb-6"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-2">Privacy Policy</h1>
          <p className="text-muted">Last updated: {LEGAL_UPDATED}</p>
        </div>

        {/* Content */}
        <div className="card p-5 sm:p-8 space-y-8 leading-relaxed">
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">1. Introduction</h2>
            <p className="text-muted leading-relaxed">
              At QA Daily, we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains 
              how we collect, use, disclose, and safeguard your information when you use our Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">2. Information We Collect</h2>
            
            <h3 className="text-xl font-semibold text-fg mb-3 mt-4">Personal Information</h3>
            <p className="text-muted leading-relaxed mb-3">
              When you create an account, we collect:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Name</li>
              <li>Email address</li>
              <li>Profile picture (optional)</li>
              <li>Password (encrypted), if you sign up with email</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              If you sign in with Google, we receive your name, email address and profile picture from Google.
              We never see your Google password.
            </p>

            <h3 className="text-xl font-semibold text-fg mb-3 mt-6">Usage Information</h3>
            <p className="text-muted leading-relaxed mb-3">
              We automatically collect certain information when you use the Service:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Articles you view, bookmark, or interact with</li>
              <li>Your source preferences and filter settings</li>
              <li>Device information and browser type</li>
              <li>IP address and general location data</li>
              <li>Usage patterns and timestamps</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">3. How We Use Your Information</h2>
            <p className="text-muted leading-relaxed mb-3">
              We use the collected information to:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Provide and maintain the Service</li>
              <li>Personalize your content feed based on preferences</li>
              <li>Improve and optimize the Service</li>
              <li>Send you service-related notifications</li>
              <li>Send the Morning Brief daily email, only if you turn it on</li>
              <li>Respond to your comments and questions</li>
              <li>Detect and prevent fraud or abuse</li>
              <li>Analyze usage trends and patterns</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">4. Morning Brief email</h2>
            <p className="text-muted leading-relaxed">
              The Morning Brief is a daily email with top testing stories. It is off until you turn it on in your account. We use
              your name, email address and source preferences to put it together, and we record when each email was sent. Every
              email has a one-click unsubscribe link, and you can also turn it off under Account → Email. Emails are sent through
              our email provider, which handles your address only to deliver them.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">5. Information Sharing</h2>
            <p className="text-muted leading-relaxed mb-3">
              We do not sell your personal information. We may share your information only in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li><strong className="text-fg">With your consent:</strong> When you explicitly agree to share information</li>
              <li><strong className="text-fg">Service providers:</strong> With third-party vendors who help us operate the Service (hosting, analytics, email)</li>
              <li><strong className="text-fg">Legal requirements:</strong> When required by law or to protect our rights</li>
              <li><strong className="text-fg">Business transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">6. Data Security</h2>
            <p className="text-muted leading-relaxed">
              We implement appropriate technical and organizational measures to protect your personal data, including:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4 mt-3">
              <li>Encrypted password storage</li>
              <li>Secure HTTPS connections</li>
              <li>Regular security assessments</li>
              <li>Access controls and authentication</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">7. Cookies and Tracking</h2>
            <p className="text-muted leading-relaxed mb-3">
              We use cookies and similar tracking technologies to:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Keep you logged in</li>
              <li>Remember your preferences</li>
              <li>Analyze how you use the Service</li>
              <li>Improve performance and user experience</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              We use Google Tag Manager and Google Analytics to understand which pages and features people use, for example which
              articles, books or tools are opened. This data is about usage, not about you by name. Your sign-in and preferences are
              kept in your browser's local storage.
            </p>
            <p className="text-muted leading-relaxed mt-3">
              You can control cookies through your browser settings, but disabling them may affect Service functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">8. Your Rights</h2>
            <p className="text-muted leading-relaxed mb-3">
              You have the right to:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li><strong className="text-fg">Access:</strong> Request a copy of your personal data</li>
              <li><strong className="text-fg">Correction:</strong> Update inaccurate or incomplete information</li>
              <li><strong className="text-fg">Deletion:</strong> Request deletion of your account and data</li>
              <li><strong className="text-fg">Portability:</strong> Receive your data in a structured format</li>
              <li><strong className="text-fg">Opt-out:</strong> Unsubscribe from marketing communications</li>
            </ul>
            <p className="text-muted leading-relaxed mt-3">
              To exercise these rights, contact us at {CONTACT_EMAIL}
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">9. Data Retention</h2>
            <p className="text-muted leading-relaxed">
              We retain your personal data only as long as necessary for the purposes outlined in this Privacy Policy, unless a 
              longer retention period is required by law. When you delete your account, we will delete or anonymize your data within 
              30 days, except where we are legally required to retain it.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">10. Third-Party Content</h2>
            <p className="text-muted leading-relaxed">
              QA Daily aggregates content from third-party sources. When you click on external links, you leave our Service and are 
              subject to the privacy policies of those external sites. We are not responsible for the privacy practices of third-party 
              websites.
            </p>
            <p className="text-muted leading-relaxed mt-3">
              Bookshelf links go to Amazon. If you buy there, Amazon's own privacy policy applies.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">11. Children's Privacy</h2>
            <p className="text-muted leading-relaxed">
              The Service is not intended for users under 13 years of age. We do not knowingly collect personal information from 
              children under 13. If you believe we have collected data from a child, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">12. International Data Transfers</h2>
            <p className="text-muted leading-relaxed">
              Your information may be transferred to and processed in countries other than your country of residence. We ensure 
              appropriate safeguards are in place to protect your data in accordance with this Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">13. Changes to This Policy</h2>
            <p className="text-muted leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new 
              Privacy Policy on this page and updating the "Last updated" date. We encourage you to review this Privacy Policy 
              periodically.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">14. Contact Us</h2>
            <p className="text-muted leading-relaxed">
              If you have any questions about this Privacy Policy or our data practices, please contact us:
            </p>
            <div className="mt-3 space-y-1">
              <p className="text-brand">Email: {CONTACT_EMAIL}</p>
              <p className="text-muted">Naveen Automation Labs</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}