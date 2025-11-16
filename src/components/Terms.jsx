import React from 'react';

export default function Terms({ onBack }) {
  return (
    <div className="min-h-screen bg-[#0E1217]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-[#7D8590] hover:text-[#E1E7EF] transition-colors mb-6"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          
          <h1 className="text-4xl font-bold text-[#E1E7EF] mb-2">Terms of Service</h1>
          <p className="text-[#7D8590]">Last updated: October 28, 2025</p>
        </div>

        {/* Content */}
        <div className="bg-[#161B22] rounded-xl border border-[#30363D] p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">1. Acceptance of Terms</h2>
            <p className="text-[#7D8590] leading-relaxed">
              By accessing and using QA Daily ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
              If you do not agree to these Terms of Service, please do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">2. Description of Service</h2>
            <p className="text-[#7D8590] leading-relaxed mb-3">
              QA Daily is a content aggregation platform that curates and displays articles, tutorials, and resources related to 
              software testing and quality assurance from various third-party sources.
            </p>
            <p className="text-[#7D8590] leading-relaxed">
              The Service allows users to discover, bookmark, and engage with content. We do not own or claim ownership of the 
              content aggregated from external sources.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">3. User Accounts</h2>
            <p className="text-[#7D8590] leading-relaxed mb-3">
              To access certain features of the Service, you may be required to create an account. You agree to:
            </p>
            <ul className="list-disc list-inside text-[#7D8590] space-y-2 ml-4">
              <li>Provide accurate and complete registration information</li>
              <li>Maintain the security of your password</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">4. User Conduct</h2>
            <p className="text-[#7D8590] leading-relaxed mb-3">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc list-inside text-[#7D8590] space-y-2 ml-4">
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe upon the rights of others</li>
              <li>Submit false, misleading, or inappropriate content</li>
              <li>Attempt to gain unauthorized access to the Service</li>
              <li>Interfere with or disrupt the Service or servers</li>
              <li>Use automated systems to access the Service without permission</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">5. Content Submission</h2>
            <p className="text-[#7D8590] leading-relaxed">
              Users may submit article links for inclusion in QA Daily. By submitting content, you warrant that you have the right 
              to share such links and that the content does not violate any third-party rights or applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">6. Intellectual Property</h2>
            <p className="text-[#7D8590] leading-relaxed mb-3">
              The Service and its original content (excluding aggregated third-party content), features, and functionality are owned 
              by Naveen Automation Labs and are protected by international copyright, trademark, and other intellectual property laws.
            </p>
            <p className="text-[#7D8590] leading-relaxed">
              All aggregated content remains the property of their respective owners. QA Daily provides links and references to 
              external content for educational and informational purposes only.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">7. Third-Party Links</h2>
            <p className="text-[#7D8590] leading-relaxed">
              The Service contains links to third-party websites. We have no control over and assume no responsibility for the 
              content, privacy policies, or practices of any third-party sites or services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">8. Disclaimer of Warranties</h2>
            <p className="text-[#7D8590] leading-relaxed">
              The Service is provided on an "AS IS" and "AS AVAILABLE" basis. We make no warranties, expressed or implied, regarding 
              the Service, including but not limited to warranties of merchantability, fitness for a particular purpose, or 
              non-infringement.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">9. Limitation of Liability</h2>
            <p className="text-[#7D8590] leading-relaxed">
              To the maximum extent permitted by law, Naveen Automation Labs shall not be liable for any indirect, incidental, 
              special, consequential, or punitive damages resulting from your use of or inability to use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">10. Modifications to Terms</h2>
            <p className="text-[#7D8590] leading-relaxed">
              We reserve the right to modify these terms at any time. We will notify users of any material changes by posting the 
              new Terms of Service on this page and updating the "Last updated" date.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">11. Termination</h2>
            <p className="text-[#7D8590] leading-relaxed">
              We may terminate or suspend your account and access to the Service immediately, without prior notice, for any reason, 
              including breach of these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#E1E7EF] mb-4">12. Contact Information</h2>
            <p className="text-[#7D8590] leading-relaxed">
              If you have any questions about these Terms, please contact us at:
            </p>
            <p className="text-[#667eea] mt-2">
                Email: submit@naveenautomationlabs.com                          
             </p>
             <p className="text-[#667eea] mt-2">
                Naveen Automation Labs                          
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}