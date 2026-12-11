import { motion } from 'framer-motion'

const ease = [0.23, 1, 0.32, 1] as const

/** Apple tile heading: display-lg 40/600, one quiet line under it. No kicker. */
export default function SectionHead({
  title,
  lead,
  dark = false,
  id,
}: {
  title: string
  lead?: string
  dark?: boolean
  id?: string
}) {
  return (
    <motion.div
      className="max-w-[680px]"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease }}
    >
      <h2
        id={id}
        className={`text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.015em] ${dark ? 'text-white' : 'text-ink'}`}
      >
        {title}
      </h2>
      {lead && (
        <p className={`mt-3 text-[17px] leading-[1.47] tracking-[-0.022em] ${dark ? 'text-[#cccccc]' : 'text-ink-3'}`}>{lead}</p>
      )}
    </motion.div>
  )
}
