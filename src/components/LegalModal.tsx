import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Shield,
  FileText,
  AlertTriangle,
  Mail,
  CheckCircle,
  ExternalLink,
  Lock,
  Eye,
  Send,
  Building2,
  Sparkles,
} from 'lucide-react';
import { Language, TranslationDictionary } from '../types';
import { saveContactInquiry } from '../services/supabase';

export type LegalTabType = 'privacy' | 'terms' | 'dmca' | 'about_contact';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LegalTabType;
  currentLang: Language;
  t: TranslationDictionary;
  onOpenAdmin?: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy',
  currentLang,
  t,
  onOpenAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTabType>(initialTab);
  const privacyTabTapCountRef = useRef(0);
  const privacyTabResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Contact Form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('general');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactEmail.trim() || !contactMessage.trim()) return;

    setIsSubmitting(true);
    // Simulate real API dispatch
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    setIsSubmitted(true);

    // Save record locally for audit
    const submission = {
      name: contactName,
      email: contactEmail,
      subject: contactSubject,
      message: contactMessage,
      date: new Date().toISOString(),
    };

    // Dispatch to Supabase if connected
    await saveContactInquiry(submission);

    try {
      const existing = JSON.parse(localStorage.getItem('nextpass_contact_inquiries') || '[]');
      existing.unshift(submission);
      localStorage.setItem('nextpass_contact_inquiries', JSON.stringify(existing));
    } catch {
      // quiet
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#1A1918]/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-[#F5F4EF] dark:bg-[#1C1B19] rounded-[12px] border border-[#E0DDD5] dark:border-[#363430] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-[#E0DDD5] dark:border-[#363430] bg-[#EAE8E1] dark:bg-[#262522] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[8px] bg-[#D97757] text-white flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#1A1918] dark:text-[#F0EFEA] leading-tight">
                {t.legalTitle}
              </h2>
              <p className="text-[11px] text-[#D97757] font-medium">
                {t.legalSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA] hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors"
            aria-label={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-b border-[#E0DDD5] dark:border-[#363430] bg-[#EAE8E1]/60 dark:bg-[#262522]/60 px-3 pt-2 overflow-x-auto no-scrollbar shrink-0 gap-1">
          <button
            onClick={() => {
              setActiveTab('privacy');
              setIsSubmitted(false);
              if (onOpenAdmin) {
                if (privacyTabResetTimerRef.current) clearTimeout(privacyTabResetTimerRef.current);
                privacyTabResetTimerRef.current = setTimeout(() => {
                  privacyTabTapCountRef.current = 0;
                  privacyTabResetTimerRef.current = null;
                }, 3000);
                privacyTabTapCountRef.current += 1;
                if (privacyTabTapCountRef.current >= 7) {
                  privacyTabTapCountRef.current = 0;
                  if (privacyTabResetTimerRef.current) {
                    clearTimeout(privacyTabResetTimerRef.current);
                    privacyTabResetTimerRef.current = null;
                  }
                  onClose();
                  onOpenAdmin();
                }
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-[8px] transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'border-[#D97757] text-[#D97757] bg-[#F5F4EF] dark:bg-[#1C1B19]'
                : 'border-transparent text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{t.legalPrivacyPolicy}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('terms');
              setIsSubmitted(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-[8px] transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'terms'
                ? 'border-[#D97757] text-[#D97757] bg-[#F5F4EF] dark:bg-[#1C1B19]'
                : 'border-transparent text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.legalTermsOfService}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('dmca');
              setIsSubmitted(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-[8px] transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'dmca'
                ? 'border-[#D97757] text-[#D97757] bg-[#F5F4EF] dark:bg-[#1C1B19]'
                : 'border-transparent text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{t.legalDisclaimerDmca}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('about_contact');
              setIsSubmitted(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-[8px] transition-all border-b-2 whitespace-nowrap ${
              activeTab === 'about_contact'
                ? 'border-[#D97757] text-[#D97757] bg-[#F5F4EF] dark:bg-[#1C1B19]'
                : 'border-transparent text-[#5C5A55] dark:text-[#A8A49B] hover:text-[#1A1918] dark:hover:text-[#F0EFEA]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{t.legalAboutContact}</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-[#1A1918] dark:text-[#F0EFEA] text-xs sm:text-sm leading-relaxed">
          {/* TAB 1: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-3">
                <Shield className="w-5 h-5 text-[#D97757] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-serif font-bold text-[#1A1918] dark:text-[#F0EFEA] block">
                    Google Play Data Safety & AdSense/AdMob Verified
                  </span>
                  <span className="text-[#5C5A55] dark:text-[#A8A49B]">
                    Last updated: December 2026. This policy applies to the Nextpass mobile web app and wrapped Android APK distribution.
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  1. Information We Collect
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Nextpass collects minimal technical telemetry required to provide high-speed content delivery and app stability:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-[#5C5A55] dark:text-[#A8A49B]">
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">Device & Network Identifiers:</strong> Operating system version (Android / Web), IP address, language preferences, and device model.</li>
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">Usage Data:</strong> Pages visited, reading preferences, search queries, and bookmarked favorites stored locally in your browser/app sandbox.</li>
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">User Communications:</strong> Voluntary contact submissions and community feedback comments.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  2. Google AdMob & Google AdSense Disclosures
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Nextpass uses Google AdMob (for Android APK distribution) and Google AdSense (for web) to display advertisements.
                  These third-party ad networks utilize cookies, web beacons, and Google Advertising IDs (AAID) to serve relevant, non-intrusive ads:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-[#5C5A55] dark:text-[#A8A49B]">
                  <li>Third-party vendors, including Google, use cookies to serve ads based on prior visits to Nextpass or other websites.</li>
                  <li>Google's use of advertising cookies enables it and its partners to serve ads based on your visit to Nextpass and other sites on the Internet.</li>
                  <li>Users may opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-[#D97757] underline font-medium inline-flex items-center gap-0.5">Google Ad Settings <ExternalLink className="w-3 h-3" /></a> or via <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer" className="text-[#D97757] underline font-medium inline-flex items-center gap-0.5">aboutads.info <ExternalLink className="w-3 h-3" /></a>.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  3. Google Play Data Safety Compliance
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  In compliance with Google Play Store policies:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-[#5C5A55] dark:text-[#A8A49B]">
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">No Data Sold:</strong> Nextpass never sells, rents, or monetizes personal user data to third-party data brokers.</li>
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">Encrypted in Transit:</strong> All data transmitted between your device and Nextpass servers is encrypted via TLS 1.3 / HTTPS.</li>
                  <li><strong className="text-[#1A1918] dark:text-[#F0EFEA]">Data Retention & Deletion:</strong> Local preferences can be purged at any time by clearing your browser/app storage. You may request deletion of submitted inquiries by emailing <code>privacy@nextpass.ai</code>.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  4. GDPR (EU) & CCPA (California) Rights
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Depending on your jurisdiction, you possess the right to: access the personal information we hold about you; request correction or deletion; restrict or object to processing; and request data portability. To exercise these rights, submit a request via our Contact tab or email <code>compliance@nextpass.ai</code>.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: TERMS OF SERVICE */}
          {activeTab === 'terms' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-3">
                <FileText className="w-5 h-5 text-[#D97757] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-serif font-bold text-[#1A1918] dark:text-[#F0EFEA] block">
                    Terms of Service & Platform User Agreement
                  </span>
                  <span className="text-[#5C5A55] dark:text-[#A8A49B]">
                    Effective date: December 2026. By accessing Nextpass, you agree to these terms.
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  1. Acceptance of Terms
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  By accessing or using Nextpass (web or Android wrapper), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree, you are prohibited from using or accessing this platform.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  2. Educational & Informational License
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Permission is granted to view, read, bookmark, and temporarily download materials on Nextpass for personal, non-commercial, educational use only. Under this license you may not:
                </p>
                <ul className="list-disc pl-5 space-y-1 mt-1 text-[#5C5A55] dark:text-[#A8A49B]">
                  <li>Modify or copy proprietary source materials without explicit authorization;</li>
                  <li>Use the materials for commercial exploitation or public display;</li>
                  <li>Attempt to reverse-engineer or inject malware into Nextpass infrastructure;</li>
                  <li>Transmit unsolicited commercial communication or spam in comments.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  3. Community Standards & Comments
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Users may submit constructive questions and reviews. Nextpass reserves the unilateral right to moderate, hide, or remove any comments deemed defamatory, abusive, infringing, or misleading.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  4. Disclaimer of Warranties & Limitation of Liability
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  Nextpass is provided "as is". Nextpass makes no warranties, expressed or implied, regarding commercial profitability, investment outcomes, or error-free continuous service.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: DISCLAIMER & DMCA POLICY */}
          {activeTab === 'dmca' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#D97757] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <span className="font-serif font-bold text-[#1A1918] dark:text-[#F0EFEA] block">
                    Educational Disclaimer & Copyright / DMCA Takedown Notice
                  </span>
                  <span className="text-[#5C5A55] dark:text-[#A8A49B]">
                    Nextpass respects intellectual property rights and acts promptly under 17 U.S.C. § 512.
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  1. Business, Financial & AI Educational Disclaimer
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  All content published on Nextpass—including financial guides, AI prompting frameworks, business valuations, and startup case studies—is provided solely for educational and informational purposes. Nextpass is not a licensed financial advisor, broker-dealer, or legal counsel. Always perform independent due diligence before committing commercial capital.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  2. Official & Authorized External Distribution
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  All Android applications (.apk) referenced or hosted on Nextpass are verified official builds provided by authorized publishers (such as Ethio Telecom) or open-source repositories. Nextpass does not host or distribute pirated software, cracked binaries, or copyright-infringing media.
                </p>
              </div>

              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1.5">
                  3. DMCA Copyright Takedown Procedure
                </h3>
                <p className="text-[#5C5A55] dark:text-[#A8A49B]">
                  If you are a copyright owner or an agent thereof and believe that any content hosted or linked on Nextpass infringes upon your copyright, you may submit a formal notification to our Designated DMCA Agent with the following elements:
                </p>
                <ol className="list-decimal pl-5 space-y-1.5 mt-2 text-[#5C5A55] dark:text-[#A8A49B]">
                  <li>A physical or electronic signature of a person authorized to act on behalf of the owner;</li>
                  <li>Identification of the copyrighted work claimed to have been infringed;</li>
                  <li>Specific identification of the material that is claimed to be infringing (URL or post title);</li>
                  <li>Contact information including your full name, address, telephone number, and email address;</li>
                  <li>A statement that you have a good-faith belief that use of the material is not authorized by the copyright owner, its agent, or the law;</li>
                  <li>A statement that the information in the notification is accurate, and under penalty of perjury, that you are authorized to act on behalf of the owner.</li>
                </ol>
                <div className="mt-3 p-3 rounded-[10px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-xs">
                  <span className="font-bold text-[#1A1918] dark:text-[#F0EFEA] block">Designated DMCA Agent:</span>
                  <span>Email: <code>dmca@nextpass.ai</code> or <code>legal@nextpass.ai</code></span>
                  <span className="block text-[#5C5A55] dark:text-[#A8A49B] mt-0.5">Response commitment: All valid DMCA notices are investigated and acted upon within 24–48 business hours.</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ABOUT US & CONTACT */}
          {activeTab === 'about_contact' && (
            <div className="space-y-5">
              {/* Mission Statement */}
              <div className="p-4 rounded-[12px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430]">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-4 h-4 text-[#D97757]" />
                  <span className="font-serif font-bold text-xs sm:text-sm text-[#1A1918] dark:text-[#F0EFEA] tracking-wide">
                    Nextpass Mission & Leadership
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5A55] dark:text-[#A8A49B] leading-relaxed">
                  Nextpass was founded with a singular ambition: to bridge the digital knowledge gap by empowering ambitious founders, students, and professionals in Ethiopia and worldwide with high-yield Artificial Intelligence tools, digital finance frameworks, and verified mobile resources.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-[#E0DDD5] dark:border-[#363430] text-center">
                  <div className="p-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                    <span className="font-serif text-base font-bold text-[#D97757]">5</span>
                    <span className="block text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">Languages Supported</span>
                  </div>
                  <div className="p-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430]">
                    <span className="font-serif text-base font-bold text-[#D97757]">100%</span>
                    <span className="block text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">Verified & Safe APKs</span>
                  </div>
                  <div className="p-2 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] border border-[#E0DDD5] dark:border-[#363430] col-span-2 sm:col-span-1">
                    <span className="font-serif text-base font-bold text-[#D97757]">&lt;24h</span>
                    <span className="block text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">Compliance Support</span>
                  </div>
                </div>
              </div>

              {/* Working Contact Form */}
              <div>
                <h3 className="font-serif text-sm font-bold text-[#1A1918] dark:text-[#F0EFEA] mb-1">
                  {t.contactUsTitle}
                </h3>
                <p className="text-xs text-[#5C5A55] dark:text-[#A8A49B] mb-3">
                  {t.contactUsDesc}
                </p>

                {isSubmitted ? (
                  <div className="p-4 rounded-[12px] bg-emerald-600/10 border border-emerald-600/25 text-emerald-700 dark:text-emerald-300 flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-xs sm:text-sm block">
                        {t.formSubmitted}
                      </span>
                      <span className="text-[11px] opacity-90 mt-1 block">
                        A confirmation receipt has been logged. Our compliance officer will reach out to <strong>{contactEmail}</strong>.
                      </span>
                      <button
                        onClick={() => {
                          setIsSubmitted(false);
                          setContactMessage('');
                        }}
                        className="mt-2 text-xs font-semibold underline"
                      >
                        Send another inquiry
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          {t.formName}
                        </label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="e.g. Dawit Haile"
                          className="w-full px-3 py-2 text-xs rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                          {t.formEmail}
                        </label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full px-3 py-2 text-xs rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                        {t.formSubject}
                      </label>
                      <select
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                      >
                        <option value="general">General Inquiries & Feedback</option>
                        <option value="partnership">Business & Ad Partnerships</option>
                        <option value="dmca">DMCA & Copyright Notification</option>
                        <option value="gdpr">GDPR / Data Subject Request</option>
                        <option value="apk">APK Verification & Security</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5A55] dark:text-[#A8A49B] mb-1">
                        {t.formMessage}
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Please detail your question, partnership proposal, or compliance concern..."
                        className="w-full px-3 py-2 text-xs rounded-[8px] bg-[#EAE8E1] dark:bg-[#262522] border border-[#E0DDD5] dark:border-[#363430] text-[#1A1918] dark:text-[#F0EFEA] focus:outline-none focus:border-[#D97757]"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[#5C5A55] dark:text-[#A8A49B]">
                        Direct: <code>legal@nextpass.ai</code>
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-4 py-2 bg-[#D97757] hover:bg-[#C66647] text-white font-semibold text-xs rounded-[8px] flex items-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSubmitting ? 'Sending...' : t.formSubmit}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 border-t border-[#E0DDD5] dark:border-[#363430] bg-[#EAE8E1] dark:bg-[#262522] flex items-center justify-between text-[11px] text-[#5C5A55] dark:text-[#A8A49B] shrink-0">
          <span>© 2026 Nextpass AI Hub. {t.allRightsReserved}</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#F5F4EF] dark:bg-[#1C1B19] text-[#1A1918] dark:text-[#F0EFEA] border border-[#E0DDD5] dark:border-[#363430] font-medium text-xs hover:bg-[#E0DDD5] dark:hover:bg-[#302E2A] transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
