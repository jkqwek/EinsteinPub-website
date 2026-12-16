import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, RefreshCw } from "lucide-react"
import einsteinImage from "../assets/einstein.png"

const thoughts = [
  "Любопытство — лучший повод задать ещё один вопрос.",
  "Большие идеи любят хорошую компанию.",
  "Не переставайте удивляться. Именно так начинаются открытия.",
  "Хороший вечер — это время для хороших мыслей.",
]

export function ProfessorNote() {
  const [index, setIndex] = useState(0)
  const [imageVisible, setImageVisible] = useState(false)

  const nextThought = () => {
    setIndex((current) => (current + 1) % thoughts.length)
  }

  return (
    <section className="relative z-20 overflow-visible bg-forest-dark border-y border-gold/10">
      <div className="max-w-7xl mx-auto px-6 relative overflow-visible">
        <div className="relative min-h-[390px] md:min-h-[430px] flex items-center">
          <div className="relative z-20 py-14 md:py-16 max-w-[650px] w-full">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-8">
                <span className="w-8 h-[2px] bg-gold" />
                <span className="text-gold text-xs font-bold uppercase tracking-[0.2em]">
                  Мысли великих умов
                </span>
              </div>

              <div className="min-h-[130px] flex items-center">
                <AnimatePresence mode="wait">
                  <motion.h2
                    key={index}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold leading-snug text-offwhite max-w-[570px]"
                  >
                    {thoughts[index]}
                  </motion.h2>
                </AnimatePresence>
              </div>

              <p className="mt-5 text-sm text-offwhite-dim">
                Небольшая заметка от EinsteinPub
              </p>

              <button
                type="button"
                onClick={nextThought}
                className="mt-9 inline-flex items-center gap-3 text-gold hover:text-gold-light transition-colors uppercase text-xs font-bold tracking-wider group"
              >
                <RefreshCw
                  size={15}
                  className="transition-transform duration-500 group-hover:rotate-180"
                />
                Ещё одна мысль
                <ArrowRight
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 110, y: 75 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            onAnimationComplete={() => setImageVisible(true)}
            transition={{
              type: "spring",
              stiffness: 65,
              damping: 17,
              mass: 1.1,
            }}
            className="absolute z-10 right-[-35px] md:right-[-15px] bottom-[-60px] w-[55%] md:w-[48%] h-[390px] md:h-[570px] pointer-events-none"
          >
            <motion.div
              animate={
                imageVisible
                  ? { rotate: [0, -1.5, 1.5, 0] }
                  : { rotate: 0 }
              }
              transition={
                imageVisible
                  ? {
                      duration: 5,
                      ease: "easeInOut",
                      repeat: Infinity,
                      repeatType: "loop",
                    }
                  : { duration: 0 }
              }
              style={{ transformOrigin: "50% 100%" }}
              className="w-full h-full"
            >
              <img
                src={einsteinImage}
                alt="Альберт Эйнштейн"
                className="w-full h-full object-contain object-bottom"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}