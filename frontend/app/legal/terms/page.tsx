export default function TermsOfService() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 py-12 px-4">
            <div className="max-w-4xl mx-auto space-y-8">
                <header className="text-center space-y-4">
                    <h1 className="text-4xl font-display font-black text-white">Terms of Service</h1>
                    <p className="text-slate-400">Last Updated: January 2024</p>
                </header>

                <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-8 space-y-6">
                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">1. Acceptance of Terms</h2>
                        <p className="text-slate-300 leading-relaxed">
                            By using EthoScan, you agree to these terms. If you do not agree, please do not use our service.
                            We reserve the right to modify these terms at any time.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">2. Service Description</h2>
                        <p className="text-slate-300 leading-relaxed">
                            EthoScan is an independent research tool that analyzes publicly available information about
                            companies. We are NOT a consumer reporting agency under the Fair Credit Reporting Act (FCRA).
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>We do not provide consumer reports</li>
                            <li>We do not verify all information with the companies themselves</li>
                            <li>Our analysis is algorithmic and may contain errors</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">3. No Professional Advice</h2>
                        <p className="text-slate-300 leading-relaxed">
                            EthoScan does NOT provide:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Legal advice</li>
                            <li>Financial advice</li>
                            <li>Investment advice</li>
                            <li>Professional consulting services</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            Always consult qualified professionals for important decisions.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">4. Data Sources & Accuracy</h2>
                        <p className="text-slate-300 leading-relaxed">
                            Our data comes from:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Government records (.gov websites)</li>
                            <li>Court documents</li>
                            <li>News articles</li>
                            <li>Official company filings</li>
                            <li>Public databases</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            <strong>Important:</strong> Information may be incomplete, outdated, or inaccurate.
                            We make no guarantees about data accuracy. Always verify critical information independently.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">5. Intellectual Property</h2>
                        <p className="text-slate-300 leading-relaxed">
                            <strong>Company Logos:</strong> We do NOT use actual company logos. Instead, we generate
                            abstract visual representations using company initials and color algorithms. These are NOT
                            official trademarks and are used for identification purposes only.
                        </p>
                        <p className="text-slate-300 mt-2">
                            <strong>Our Content:</strong> The EthoScan interface, analysis algorithms, and original
                            content are proprietary. You may not scrape, copy, or redistribute our service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">6. Prohibited Uses</h2>
                        <p className="text-slate-300 leading-relaxed">
                            You may NOT use EthoScan for:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Consumer reporting (violates FCRA)</li>
                            <li>Employment screening</li>
                            <li>Tenant screening</li>
                            <li>Credit decisions</li>
                            <li>Insurance underwriting</li>
                            <li>Harassment or stalking</li>
                            <li>Commercial resale of data</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">7. Limitation of Liability</h2>
                        <p className="text-slate-300 leading-relaxed">
                            TO THE MAXIMUM EXTENT PERMITTED BY LAW:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>EthoScan is provided "AS IS" without warranties</li>
                            <li>We are not liable for any damages arising from use</li>
                            <li>We do not guarantee accuracy, completeness, or reliability</li>
                            <li>Your use is at your sole risk</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">8. Third-Party Services</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We may link to third-party websites. We do not control or endorse these sites and are not
                            responsible for their content, privacy practices, or terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">9. Privacy</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We collect minimal data necessary to provide our service. See our Privacy Policy for details.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">10. Changes to Service</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We reserve the right to modify, suspend, or discontinue any part of our service at any time
                            without notice.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">11. Contact</h2>
                        <p className="text-slate-300 leading-relaxed">
                            For questions about these terms, contact us at: legal@ethoscan.app
                        </p>
                    </section>

                    <div className="border-t border-white/10 pt-6 mt-8">
                        <p className="text-sm text-slate-500 italic">
                            <strong>IMPORTANT:</strong> This is not legal advice. These terms are provided for informational
                            purposes. Consult your own legal counsel regarding your specific situation.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}