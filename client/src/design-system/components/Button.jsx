import { motion, useReducedMotion } from "motion/react";
import styles from "./Button.module.css";

export function Button({
  children,
  variant = "filled",
  className = "",
  ...props
}) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
