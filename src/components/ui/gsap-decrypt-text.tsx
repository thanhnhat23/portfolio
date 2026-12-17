"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import gsap from "gsap"

interface GsapDecryptTextProps {
  text: string
  scrambleChars?: string
  duration?: number
  speed?: number
  triggerOnHover?: boolean
  className?: string
  as?: React.ElementType
}

const DEFAULT_CHARS = "!<>-_\\/[]{}—=+*^?#0101XYZ@"

export function GsapDecryptText({
  text,
  scrambleChars = DEFAULT_CHARS,
  duration = 0.8,
  triggerOnHover = true,
  className = "",
  as: Component = "span",
}: GsapDecryptTextProps) {
  const [displayText, setDisplayText] = useState(text)
  const isScramblingRef = useRef(false)
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  const scramble = useCallback(() => {
    if (isScramblingRef.current) return
    isScramblingRef.current = true

    const length = text.length
    const progressObj = { value: 0 }

    if (tweenRef.current) tweenRef.current.kill()

    tweenRef.current = gsap.to(progressObj, {
      value: length,
      duration: duration,
      ease: "power2.inOut",
      onUpdate: () => {
        const revealedCount = Math.floor(progressObj.value)
        let output = ""

        for (let i = 0; i < length; i++) {
          if (i < revealedCount) {
            output += text[i]
          } else if (text[i] === " ") {
            output += " "
          } else {
            output += scrambleChars[Math.floor(Math.random() * scrambleChars.length)]
          }
        }

        setDisplayText(output)
      },
      onComplete: () => {
        setDisplayText(text)
        isScramblingRef.current = false
      },
    })
  }, [text, scrambleChars, duration])

  useEffect(() => {
    scramble()
    return () => {
      if (tweenRef.current) tweenRef.current.kill()
    }
  }, [scramble])

  return (
    <Component
      className={`font-mono select-none cursor-default ${className}`}
      onMouseEnter={triggerOnHover ? scramble : undefined}
    >
      {displayText}
    </Component>
  )
}
