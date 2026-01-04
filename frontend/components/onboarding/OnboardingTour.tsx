'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './OnboardingTour.module.css';
import { X, ArrowRight, ArrowLeft, Search, Database, ShieldCheck, Sparkles } from 'lucide-react';

interface TourStep {
    title: string;
    description: string;
    icon: React.ReactNode;
    path: string;
    color: string;
    gradient: string;
}

const TOUR_STEPS: TourStep[] = [
    {
        title: "EthoScan Terminal",
        description: "Enterprise-grade corporate ethics intelligence. Verified data points reveal the true impact of the global entities you monitor.",
        icon: <ShieldCheck size={40} />,
        path: "/",
        color: "#f59e0b",
        gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
    },
    {
        title: "Anonymous Investigations",
        description: "Search metrics are stored strictly in your local browser cache. No sign-in required, zero server-side tracking, 100% compliance safe.",
        icon: <Search size={40} />,
        path: "/",
        color: "#3b82f6",
        gradient: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
    },
    {
        title: "Local Ethics Database",
        description: "Your investigative history resides locally on this machine. Build a persistent profile of ethical monitoring without compromising your identity.",
        icon: <Database size={40} />,
        path: "/",
        color: "#10b981",
        gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)"
    }
];

// Animation variants
const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.4 } },
    exit: { opacity: 0, transition: { duration: 0.3 } }
};

const modalVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 50 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, delay: 0.1 } },
    exit: { opacity: 0, scale: 0.9, y: -30, transition: { duration: 0.2 } }
};

const contentVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -50, transition: { duration: 0.2 } }
};

export default function OnboardingTour() {
    const { isGuest, user, continueAsGuest } = useAuth();
    const [isVisible, setIsVisible] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        // Show if user hasn't visited before (checked via localStorage flag strictly for onboarding shown)
        const hasSeenTour = localStorage.getItem('ethoscan_tour_seen');
        if (!hasSeenTour) {
            // Small delay for entrance
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleDismiss = () => {
        setIsVisible(false);
        localStorage.setItem('ethoscan_tour_seen', 'true');
        // If getting started, default to guest mode if not logged in
        if (!user && !isGuest) {
            continueAsGuest();
        }
    };

    const handleNext = () => {
        if (currentStep < TOUR_STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            handleDismiss();
        }
    };

    if (!isVisible) return null;

    const step = TOUR_STEPS[currentStep];
    const isLastStep = currentStep === TOUR_STEPS.length - 1;

    return (
        <AnimatePresence mode="wait">
            <motion.div
                className={styles.overlay}
                variants={overlayVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
            >
                <div className={styles.particles}>
                    {[...Array(15)].map((_, i) => (
                        <motion.div
                            key={i}
                            className={styles.particle}
                            animate={{
                                y: [0, -800],
                                opacity: [0, 0.8, 0],
                                scale: [0, 1, 0]
                            }}
                            transition={{
                                // eslint-disable-next-line react-hooks/purity
                                duration: Math.random() * 8 + 8,
                                repeat: Infinity,
                                // eslint-disable-next-line react-hooks/purity
                                delay: Math.random() * 5,
                                ease: "linear"
                            }}
                            style={{
                                // eslint-disable-next-line react-hooks/purity
                                left: `${Math.random() * 100}%`,
                                bottom: `-50px`
                            }}
                        />
                    ))}
                </div>

                <motion.div
                    className={styles.modal}
                    variants={modalVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                >
                    <button className={styles.closeBtn} onClick={handleDismiss}>
                        <X size={20} />
                    </button>

                    <div className={styles.header}>
                        <Sparkles className={styles.sparkle} size={32} />
                        <h2>EthoScan Terminal</h2>
                        <p>Intelligence for the Conscience Consumer</p>
                    </div>

                    <div className={styles.progressContainer}>
                        <motion.div
                            className={styles.progressBar}
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentStep + 1) / TOUR_STEPS.length) * 100}%` }}
                            transition={{ duration: 0.5 }}
                            style={{ background: step.gradient }}
                        />
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            className={styles.stepContainer}
                            variants={contentVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                        >
                            <motion.div
                                className={styles.iconGlow}
                                style={{ background: step.gradient }}
                                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            />

                            <div className={styles.iconCircle} style={{ background: step.gradient }}>
                                {step.icon}
                            </div>

                            <h3 className={styles.stepTitle}>{step.title}</h3>
                            <p className={styles.stepDescription}>{step.description}</p>
                        </motion.div>
                    </AnimatePresence>

                    <div className={styles.footer}>
                        <div className={styles.dots}>
                            {TOUR_STEPS.map((_, idx) => (
                                <button
                                    key={idx}
                                    className={`${styles.dot} ${idx === currentStep ? styles.dotActive : ''}`}
                                    onClick={() => setCurrentStep(idx)}
                                    style={idx === currentStep ? { background: step.color } : {}}
                                />
                            ))}
                        </div>

                        <div className={styles.actions}>
                            {currentStep > 0 && (
                                <button className={styles.prevBtn} onClick={() => setCurrentStep(c => c - 1)}>
                                    Back
                                </button>
                            )}
                            <button
                                className={styles.nextBtn}
                                onClick={handleNext}
                                style={{ background: step.gradient }}
                            >
                                {isLastStep ? "Launch Terminal" : "Next"}
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
