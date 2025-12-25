import React from "react";
import { useNavigate } from "react-router-dom";
// import logo from "../assets/images/logos/dashboard-logo-blue.png";

const Terms_Condition = () => {
    const navigate = useNavigate();

    return (

        <div className="dashboard">
            <div id="page-content-wrapper"
                className="d-flex flex-column align-items-center bg-light"
                style={{ minHeight: "100vh", overflowY: "auto", padding: "20px" }}
            >
                <div className="container bg-white px-4 py-2 shadow-sm rounded-3" style={{ maxWidth: "1000px" }}>
                    {/* Customer Support and Back Button */}
                    <div className="d-flex justify-content-end align-items-center mt-4">
                        <button
                            onClick={() => navigate("/")}
                            className="btn px-4 py-2"
                            style={{
                                padding: '10px 0',
                                backgroundColor: 'white',
                                color: '#111',
                                border: '2px solid #070759',    
                                borderRadius: '4px',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer'
                            }}
                        >
                            <i class="fa-solid fa-arrow-left me-2" style={{fontSize:'12px'}}></i>  Back To Login
                        </button>
                    </div>
                    {/* Logo Section */}
                    <div className="text-center mb-3">
                        <img src='/images/logo/logo.png' alt="Dashboard Logo" className="img-fluid" style={{ maxWidth: "180px" }} />
                    </div>

                    {/* Terms and Conditions Section */}
                    <h4 className="text-center fw-semibold" style={{ color: '#070759' }}>TERMS AND CONDITIONS</h4>
                    <div className="terms-content text-secondary mt-3">
                        <ol>
                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Introduction</li>
                            <p className="mt-2 small">SKILLOREA, operated by BR ACADEMY PRIVATE LIMITED under KOVAI TECH INDIA GROUP, is committed to protecting your privacy. This policy governs your use of the SKILLOREA Learning App, www.skillorea.com, and related services. We strive to maintain the highest standards of security and user privacy while providing excellent educational services.</p>

                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Information Collection and Use</li>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Personal details including name, age, email, location, and phone number which are essential for creating and maintaining your account and providing personalized services</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Transaction information related to any purchases or financial activities conducted through our platform</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Support-related communications to help us better assist you with any issues or queries</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Camera and microphone access may be required for certain classroom experiences to ensure interactive learning</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>All sessions are recorded for quality assurance and training purposes</li>
                            </ul>

                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Automatically Collected Information</li>
                            <p className="text-dark fw-semibold small">Our system automatically collects:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Device information including device ID, IP address, and operating system</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Usage patterns to understand how our services are being utilized</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Browser information for optimization
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Payment processing data for secure transactions</li>
                            </ul>
                            <p className="text-dark fw-semibold small">Data Usage and Sharing</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Service Improvement: Constant analysis of user interaction helps us enhance our platform</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Content Personalization: Your learning patterns help us tailor content to your needs</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Pattern Analysis: We study learning behaviors to optimize our teaching methods
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Payment processing data for secure transactions</li>
                            </ul>


                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Information Sharing Guidelines</li>
                            <p className="text-dark fw-semibold small">We may share information:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>For legal compliance purposes</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>To protect our rights and interests</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>With trusted service providers who assist in operations
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>For behavioral analysis to improve services</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>With company subsidiaries and affiliates as needed</li>
                            </ul>

                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Security and Data Storage</li>
                            <p className="text-dark fw-semibold small">Our commitment to security is demonstrated through:</p>
                            <p className="small text-dark mt-1">Our platform implements comprehensive security measures to protect user data. All communications are secured using industry-standard protocols, and we perform regular security updates to maintain data integrity. We retain user data for a minimum of three years after account deactivation to comply with regulatory requirements and ensure service continuity.</p>


                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>User Rights and Consent</li>
                            <p className="text-dark fw-semibold small">We may share information:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>For legal compliance purposes</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>To protect our rights and interests</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>With trusted service providers who assist in operations
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>For behavioral analysis to improve services</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>With company subsidiaries and affiliates as needed</li>
                            </ul>
                            <p className="text-dark small fw-semibold mt-1">For users under 18, parental consent is mandatory for account creation and platform use.</p>

                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Terms of Use</li>
                            <p className="text-dark fw-semibold small">Intellectual Property Rights</p>
                            <p className=" small">All content available on SKILLOREA is proprietary and protected by copyright laws. Users are granted a limited personal, non-commercial use license. Any reproduction or distribution without explicit permission is prohibited.</p>

                            <li className="text-dark fw-semibold small">Prohibited Activities</li>
                            <p className="text-dark small mt-2">The following activities are strictly forbidden:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Unauthorized commercial use of platform content</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Posting or sharing harmful or illegal content</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Interfering with service operations
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Data harvesting or unauthorized data collection</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Attempting unauthorized access to platform systems</li>
                            </ul>



                            <li className="fw-bold mt-2 mb-2" style={{ color: '#170645', fontSize: '18px' }}>Student Financial Access and Controls</li>
                            <p className="small text-dark mt-1">
                                All financial activities involving students are governed by strict protocols:</p>

                            <p className="text-dark fw-semibold small">Parental Authorization Requirements:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>All financial transactions require explicit parental authorization</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Students under 18 must maintain linked parent/guardian accounts</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Complete compliance with RBI guidelines on minor accounts
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Adherence to Banking Regulation Act provisions</li>
                            </ul>
                            <p className="text-dark fw-semibold small">Transaction Limitations:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>One cash withdrawal permitted per calendar month</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Maximum withdrawal amounts subject to parental limits</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Full transaction history visibility to both student and parent
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>No overdraft facilities</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Special authorization required for additional transactions</li>
                            </ul>

                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Account Security Measures</p>
                            <p className="text-dark fw-semibold small">We maintain robust security through:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Mandatory two-factor authentication for all transactions</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Separate login credentials for student and parent accounts</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Automated SMS/email notifications for all transactions
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>24-hour cooling period for account setting changes</li>
                            </ul>


                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Parental Control Features</p>
                            <p className="text-dark fw-semibold small">Parents are provided with comprehensive control options:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Custom transaction limit settings</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Account freeze/unfreeze capabilities</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Real-time transaction notifications
                                </li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Complete access control</li>
                            </ul>


                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Legal Framework and Compliances</p>
                            <p className="text-dark fw-semibold small">Our operations comply with:</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>RBI Circular DBOD.No.Leg.BC.55/09.07.005/2005-06</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Know Your Customer (KYC) norms for minors</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Prevention of Money Laundering Act, 2002</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Information Technology Act, 2000</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Indian Contract Act, 1872</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Guardian and Wards Act, 1890</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Digital Payment Security Controls</li>
                            </ul>

                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Data Protection and Privacy</p>
                            <p className="text-dark fw-semibold small">We implement:</p>
                            <ul><li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Enhanced protection protocols for minors financial data</li><li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Compliance with Personal Data Protection Bill</li><li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Regular security audits</li><li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Secure storage of all authorization records</li></ul>


                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Contact Information</p>
                            <ul>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Grievance Officer: Kumar Periasamy P</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Location: 53-2, Second Floor, MKP Colony Main St, Ganapathy, Coimbatore, Tamil Nadu-641006</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Email: support@skillorea.com</li>
                                <li className="mb-1 small"><i class="fa-solid fa-circle me-2" style={{ fontSize: '6px', marginBottom: '3px' }}></i>Contact: +91 979 019 1717</li>
                            </ul>


                            <p className="fw-semibold mt-2 mb-1" style={{ color: '#170645' }}>Changes and Governing Law</p>
                            <p className="small mt-1">We reserve the right to modify these terms at any time. Continued use of the platform implies acceptance of any changes. All terms are governed by Indian law, and disputes are subject to Indian jurisdiction</p>
                            <p className="small mt-1">By using SKILLOREA services, users acknowledge and agree to all terms and conditions, including special provisions for student financial access.</p>
                        </ol>
                    </div>

                    {/* Buttons */}



                </div>
            </div>
        </div>
    );
};

export default Terms_Condition;
