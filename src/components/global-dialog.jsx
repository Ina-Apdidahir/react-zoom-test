
"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const backdropVariants = {
  visible: { opacity: 1 },
  hidden: { opacity: 0 },
};

const modalVariants = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { type: "spring", damping: 20 } },
};

const GlobalDialog = ({ isOpen, onClose, title, subtitle, description, onConfirm, confirmText = "Confirm", cancelText = "Cancel", deleting }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[50] bg-dark-black/60  bg-opacity-60 flex justify-center items-center"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={onClose}
        >
          <motion.div
            className="bg-white dark:bg-dark-gray rounded-xl p-6 w-full max-w-md mx-4 shadow-2xl z-[51]"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-dark-black dark:text-white mb-3">
              {title}
            </h2>
            <p className="text-gray-700 dark:text-light-gray/80 mb-2">{subtitle}</p>
            <p className="text-gray-700 dark:text-light-gray/80 mb-5">{description}</p>
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded bg-gray-200 dark:bg-light-gray/10 text-dark-gray dark:text-white hover:bg-gray-300"
                onClick={onClose}
                disabled={deleting}
              >
                {cancelText}
              </button>
              <button
                className={`
                  px-4 py-2 rounded text-white transition-colors
                  ${deleting
                    ? "bg-red-400 cursor-not-allowed" // Lighter red and no-allowed cursor when deleting
                    : "bg-red-600 hover:bg-red-700 cursor-pointer" // Original styles when not deleting
                  }
                `}
                disabled={deleting} // Crucial: This disables the button
                onClick={onConfirm}
              >
              {deleting ? (
                  <span className="flex items-center  px-5 ">
                    <svg
                      className="animate-spin h-4 w-4 text-light-gray"
                      xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </span>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GlobalDialog;
