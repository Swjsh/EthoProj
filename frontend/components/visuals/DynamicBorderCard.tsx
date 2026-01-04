"use client";

import React from "react";
import { motion } from "framer-motion";
import styles from "./DynamicBorderCard.module.css";
import { clsx } from "clsx";

interface DynamicBorderCardProps {
    children: React.ReactNode;
    className?: string;
    gradient?: string;
}

export default function DynamicBorderCard({
    children,
    className,
    // Default to Amber/Orange gradient for EthoScan
    gradient = "conic-gradient(from 0deg, transparent 0, #f59e0b 90deg, #d97706 180deg, transparent 270deg)"
}: DynamicBorderCardProps) {
    return (
        <div className={clsx(styles.cardWrapper, className)}>
            <motion.div
                className={styles.borderEffect}
                animate={{
                    rotate: [0, 360]
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "linear"
                }}
                style={{
                    background: gradient
                }}
            />
            <div className={styles.innerCard}>
                {children}
            </div>
        </div>
    );
}
