import { motion } from 'framer-motion'
import { person } from '../data/site'

export const AVATAR_LAYOUT_ID = 'kshitiz-clay-avatar'
export const dockTransition = { type: 'spring', duration: 0.9, bounce: 0.16 } as const

/** The one clay portrait. Rendered by the intro, then by the nav; layoutId flies it between them. */
export default function ClayAvatar({ className, priority }: { className: string; priority?: boolean }) {
  return (
    <motion.img
      layoutId={AVATAR_LAYOUT_ID}
      transition={dockTransition}
      src={person.avatar.src}
      width={person.avatar.width}
      height={person.avatar.height}
      alt=""
      draggable={false}
      fetchPriority={priority ? 'high' : undefined}
      className={`block object-cover ${className}`}
      style={{ borderRadius: 9999 }} // inline so Motion corrects the radius while it scales
    />
  )
}
