"use client"

import React, { useEffect } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "motion/react"
import { X, Download, FileText, ExternalLink } from "lucide-react"

interface ResumeModalProps {
  isOpen: boolean
  onClose: () => void
  resumeUrl?: string
}

export function ResumeModal({ isOpen, onClose, resumeUrl = "/cv.pdf" }: ResumeModalProps) {
  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = "hidden"
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = ""
    }
  }, [isOpen, onClose])

  if (typeof document === "undefined") return null

  const pdfSrc = `${resumeUrl}#toolbar=1&navpanes=0&view=FitH`

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Curriculum Vitae"
          style={{ zIndex: 120 }}
          className="fixed inset-0 flex items-center justify-center p-4 sm:p-6 md:p-10"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl max-h-[90vh] bg-card border border-border dark:border-white/12 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-10"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-border/70 dark:border-white/10 bg-card shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-9 rounded-xl bg-muted dark:bg-white/10 flex items-center justify-center text-foreground shrink-0">
                  <FileText className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-foreground truncate">Curriculum Vitae</h3>
                  <p className="text-xs text-muted-foreground truncate">
                    Thanh Nhat • Full Stack & Software Engineer
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={resumeUrl}
                  download="Thanh_Nhat_CV.pdf"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  title="Open in new tab"
                  aria-label="Open CV in new tab"
                >
                  <ExternalLink className="size-4" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors ml-1 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Modal Body / PDF Viewer */}
            <div className="relative flex-1 overflow-hidden bg-zinc-900/95 flex flex-col">
              <object
                data={pdfSrc}
                type="application/pdf"
                className="w-full h-[68vh] min-h-[420px] block"
                aria-label="Curriculum Vitae PDF Preview"
              >
                <embed
                  src={pdfSrc}
                  type="application/pdf"
                  className="w-full h-[68vh] min-h-[420px] block"
                />
                <div className="flex flex-col items-center justify-center h-[68vh] min-h-[420px] p-8 text-center text-zinc-300 gap-4">
                  <FileText className="size-10 text-zinc-400" aria-hidden="true" />
                  <div className="space-y-1 max-w-sm">
                    <p className="text-sm font-medium text-white">
                      Inline PDF preview is disabled in this browser
                    </p>
                    <p className="text-xs text-zinc-400">
                      Open the CV in a new tab or download it directly below.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-white text-zinc-950 hover:opacity-90 transition-opacity"
                    >
                      <ExternalLink className="size-3.5" />
                      <span>Open in New Tab</span>
                    </a>
                    <a
                      href={resumeUrl}
                      download="Thanh_Nhat_CV.pdf"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-white/20 text-white hover:bg-white/10 transition-colors"
                    >
                      <Download className="size-3.5" />
                      <span>Download PDF</span>
                    </a>
                  </div>
                </div>
              </object>

              {/* Bottom Quick Action Bar */}
              <div className="px-5 sm:px-6 py-3 border-t border-border/70 dark:border-white/10 bg-card flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground shrink-0">
                <span>Having trouble viewing the PDF preview?</span>
                <div className="flex items-center gap-3">
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400 hover:underline font-medium"
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span>Open in New Tab</span>
                  </a>
                  <span>•</span>
                  <a
                    href={resumeUrl}
                    download="Thanh_Nhat_CV.pdf"
                    className="inline-flex items-center gap-1.5 text-foreground hover:underline font-medium"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    <span>Download File</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
