
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'

import { useRef } from 'react'

function ParallaxImage({
  src,
  alt,
  className = '',
  imageClassName = '',
  y = 35,
  scale = 1.08,
  loading = 'lazy',
  objectPosition = 'center',
}) {
  const containerRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    [-y, y],
  )

  if (shouldReduceMotion) {
    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden ${className}`}
      >
        <img
          src={src}
          alt={alt}
          loading={loading}
          style={{ objectPosition }}
          className={`h-full w-full object-cover ${imageClassName}`}
        />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        draggable="false"
        style={{
          y: imageY,
          scale,
          objectPosition,
        }}
        className={`h-full w-full object-cover ${imageClassName}`}
      />
    </div>
  )
}

export default ParallaxImage
