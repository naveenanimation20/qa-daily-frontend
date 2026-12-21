import React from 'react';
import { CONTACT_EMAIL, LEGAL_UPDATED, openLegalPage } from '../config/legal';

export default function Terms({ onBack }) {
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
          
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-fg mb-2">Terms of Service</h1>
          <p className="text-muted">Last updated: {LEGAL_UPDATED}</p>
        </div>

        {/* Content */}
        <div className="card p-5 sm:p-8 space-y-8 leading-relaxed">
          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">1. Acceptance of Terms</h2>
            <p className="text-muted leading-relaxed">
              By accessing and using QA Daily ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
              If you do not agree to these Terms of Service, please do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">2. Description of Service</h2>
            <p className="text-muted leading-relaxed mb-3">
              QA Daily is a content aggregation platform that curates and displays articles, tutorials, and resources related to 
              software testing and quality assurance from various third-party sources.
            </p>
            <p className="text-muted leading-relaxed">
              The Service allows users to discover, bookmark, and engage with content. We do not own or claim ownership of the 
              content aggregated from external sources.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">3. User Accounts</h2>
            <p className="text-muted leading-relaxed mb-3">
              To access certain features of the Service, you may be required to create an account. You agree to:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Provide accurate and complete registration information</li>
              <li>Maintain the security of your password</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">4. User Conduct</h2>
            <p className="text-muted leading-relaxed mb-3">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc list-inside text-muted space-y-2 ml-4">
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe upon the rights of others</li>
              <li>Submit false, misleading, or inappropriate content</li>
              <li>Attempt to gain unauthorized access to the Service</li>
              <li>Interfere with or disrupt the Service or servers</li>
              <li>Use automated systems to access the Service without permission</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">5. Content Submission</h2>
            <p className="text-muted leading-relaxed">
              Users may submit article links for inclusion in QA Daily. By submitting content, you warrant that you have the right 
              to share such links and that the content does not violate any third-party rights or applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">6. Intellectual Property</h2>
            <p className="text-muted leading-relaxed mb-3">
              The Service and its original content (excluding aggregated third-party content), features, and functionality are owned 
              by Naveen Automation Labs and are protected by international copyright, trademark, and other intellectual property laws.
            </p>
            <p className="text-muted leading-relaxed">
              All aggregated content remains the property of their respective owners. QA Daily provides links and references to 
              external content for educational and informational purposes only.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">7. Content Owners and Removal Requests</h2>
            <p className="text-muted leading-relaxed mb-3">
              QA Daily shows a title, a short excerpt and a preview image for each listing, credits the author and links to the
              original page. We do not republish full articles.
            </p>
            <p className="text-muted leading-relaxed">
              If you own content listed on QA Daily and want it removed or corrected, email {CONTACT_EMAIL} with the site or page
              links. We aim to act within 48 hours, and a removed site is no longer fetched or accepted as a submission.
              See <a href="/publishers" onClick={(e) => openLegalPage(e, 'publishers')} className="text-brand hover:underline">For publishers</a> for details.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">8. Third-Party Links</h2>
            <p className="text-muted leading-relaxed">
              The Service contains links to third-party websites. We have no control over and assume no responsibility for the 
              content, privacy policies, or practices of any third-party sites or services.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">9. Disclaimer of Warranties</h2>
            <p className="text-muted leading-relaxed">
              The Service is provided on an "AS IS" and "AS AVAILABLE" basis. We make no warranties, expressed or implied, regarding 
              the Service, including but not limited to warranties of merchantability, fitness for a particular purpose, or 
              non-infringement.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">10. Limitation of Liability</h2>
            <p className="text-muted leading-relaxed">
              To the maximum extent permitted by law, Naveen Automation Labs shall not be liable for any indirect, incidental, 
              special, consequential, or punitive damages resulting from your use of or inability to use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">11. Modifications to Terms</h2>
            <p className="text-muted leading-relaxed">
              We reserve the right to modify these terms at any time. We will notify users of any material changes by posting the 
              new Terms of Service on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">12. Termination</h2>
            <p className="text-muted leading-relaxed">
              We may terminate or suspend your account and access to the Service immediately, without prior notice, for any reason, 
              including breach of these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl sm:text-2xl font-bold text-fg mb-4">13. Contact Information</h2>
            <p className="text-muted leading-relaxed">
              If you have any questions about these Terms, please contact us at:
            </p>
            <p className="text-brand mt-2">
              Email: {CONTACT_EMAIL}
            </p>
            <p className="text-muted mt-2">Naveen Automation Labs</p>
          </section>
        </div>
      </div>
    </div>
  );
}