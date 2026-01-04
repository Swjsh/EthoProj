export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 py-12 px-4">
            <div className="max-w-4xl mx-auto space-y-8">
                <header className="text-center space-y-4">
                    <h1 className="text-4xl font-display font-black text-white">Privacy Policy</h1>
                    <p className="text-slate-400">Last Updated: January 2024</p>
                </header>

                <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-8 space-y-6">
                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">1. Overview</h2>
                        <p className="text-slate-300 leading-relaxed">
                            EthoScan is committed to protecting your privacy. This policy explains what information we
                            collect, how we use it, and your rights regarding your data.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">2. Information We Collect</h2>

                        <h3 className="text-xl font-semibold text-slate-200 mt-4 mb-2">A. Automatically Collected</h3>
                        <ul className="list-disc list-inside text-slate-300 space-y-1">
                            <li>IP address (anonymized)</li>
                            <li>Browser type and version</li>
                            <li>Device information</li>
                            <li>Pages visited and time spent</li>
                            <li>Referring website</li>
                        </ul>

                        <h3 className="text-xl font-semibold text-slate-200 mt-4 mb-2">B. User-Provided</h3>
                        <ul className="list-disc list-inside text-slate-300 space-y-1">
                            <li>Company search queries</li>
                            <li>Account information (if you create an account)</li>
                            <li>Email address (for notifications if you opt-in)</li>
                            <li>Feedback or communications</li>
                        </ul>

                        <h3 className="text-xl font-semibold text-slate-200 mt-4 mb-2">C. We Do NOT Collect</h3>
                        <ul className="list-disc list-inside text-slate-300 space-y-1">
                            <li>Personal identification documents</li>
                            <li>Financial information</li>
                            <li>Payment data (we don't process payments)</li>
                            <li>Sensitive personal information</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">3. How We Use Information</h2>
                        <ul className="list-disc list-inside text-slate-300 space-y-1">
                            <li>To provide and improve our service</li>
                            <li>Analyze usage patterns to enhance user experience</li>
                            <li>Respond to user inquiries and support requests</li>
                            <li>Detect and prevent abuse or fraud</li>
                            <li>Comply with legal obligations</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">4. Data Sharing & Disclosure</h2>
                        <p className="text-slate-300 leading-relaxed">
                            <strong>We do NOT sell your personal information.</strong>
                        </p>
                        <p className="text-slate-300 mt-2">We may share information only in these cases:</p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li><strong>Service Providers:</strong> Trusted third parties who help us operate (hosting, analytics)</li>
                            <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                            <li><strong>Business Transfer:</strong> In case of merger, acquisition, or asset sale</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">5. Cookies & Tracking</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We use essential cookies for functionality and optional analytics cookies to understand usage.
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Essential cookies: Required for basic functionality</li>
                            <li>Analytics cookies: Anonymous usage statistics (opt-in)</li>
                            <li>No third-party advertising cookies</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            You can control cookies through your browser settings.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">6. Data Security</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We implement reasonable security measures to protect your information:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>HTTPS/SSL encryption for all data transmission</li>
                            <li>Secure hosting infrastructure</li>
                            <li>Regular security updates and monitoring</li>
                            <li>Limited access to personal data</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            However, no method of transmission over the internet is 100% secure.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">7. Data Retention</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We retain information only as long as necessary:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Search queries: Up to 30 days for analytics</li>
                            <li>User accounts: Until you delete your account</li>
                            <li>Logs: Up to 90 days for security purposes</li>
                            <li>Aggregated analytics: Indefinitely (anonymized)</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">8. Your Rights</h2>
                        <p className="text-slate-300 leading-relaxed">
                            Depending on your location, you may have rights to:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Access your personal data</li>
                            <li>Correct inaccurate data</li>
                            <li>Request deletion of your data</li>
                            <li>Object to processing</li>
                            <li>Data portability</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            To exercise these rights, contact us at: privacy@ethoscan.app
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">9. Third-Party Services</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We use the following third-party services:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li><strong>Vercel:</strong> Hosting and infrastructure</li>
                            <li><strong>Firebase:</strong> Database and authentication (optional)</li>
                            <li><strong>Analytics:</strong> Anonymous usage statistics (opt-in)</li>
                        </ul>
                        <p className="text-slate-300 mt-2">
                            These services have their own privacy policies.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">10. Children's Privacy</h2>
                        <p className="text-slate-300 leading-relaxed">
                            Our service is not intended for children under 13. We do not knowingly collect information
                            from children under 13. If you believe we have such information, please contact us immediately.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">11. International Data Transfers</h2>
                        <p className="text-slate-300 leading-relaxed">
                            EthoScan is based in the United States. If you are accessing from outside the US, your data
                            may be transferred to and processed in the US. By using our service, you consent to this transfer.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">12. Changes to This Policy</h2>
                        <p className="text-slate-300 leading-relaxed">
                            We may update this policy periodically. We will notify you of material changes by posting the
                            updated policy on this page with a new "Last Updated" date.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold text-amber-400 mb-3">13. Contact Us</h2>
                        <p className="text-slate-300 leading-relaxed">
                            For privacy-related questions or concerns:
                        </p>
                        <ul className="list-disc list-inside text-slate-300 mt-2 space-y-1">
                            <li>Email: privacy@ethoscan.app</li>
                            <li>Subject Line: "Privacy Request"</li>
                            <li>Response Time: Within 30 days</li>
                        </ul>
                    </section>

                    <div className="border-t border-white/10 pt-6 mt-8">
                        <p className="text-sm text-slate-500 italic">
                            <strong>IMPORTANT:</strong> This privacy policy is provided for informational purposes only
                            and does not constitute legal advice. Consult with legal counsel for compliance with applicable
                            privacy laws in your jurisdiction.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}