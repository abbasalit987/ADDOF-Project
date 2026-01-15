import { motion } from "framer-motion";

export default function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}   // start slightly down + invisible
      animate={{ opacity: 1, y: 0 }}    // fade + slide up
      exit={{ opacity: 0, y: -15 }}     // fade out when leaving
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
