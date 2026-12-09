import { motion } from "framer-motion"
import {
  Loader2,
  Clock,
  CalendarX,
  CalendarPlus,
  ArrowLeft,
  CalendarDays,
} from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { formatEventDate, useApi, type PubEvent } from "../api"
import { FormulaBackdrop } from "../components/FormulaBackdrop"

function escapeICS(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n")
}

function formatICSDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
}

function downloadCalendarEvent(event: PubEvent) {
  const startDate = new Date(event.starts_at)

  if (Number.isNaN(startDate.getTime())) {
    alert("Не удалось определить дату события.")
    return
  }

  const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000)

  const now = formatICSDate(new Date())
  const start = formatICSDate(startDate)
  const end = formatICSDate(endDate)

  const uid = `event-${event.id}@einsteinpub`

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EinsteinPub//Events//RU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeICS(event.title)}`,
  ]

  if (event.description) {
    lines.push(`DESCRIPTION:${escapeICS(event.description)}`)
  }

  lines.push("END:VEVENT", "END:VCALENDAR")

  const content = "\uFEFF" + lines.join("\r\n") + "\r\n"

  const blob = new Blob([content], {
    type: "text/calendar;charset=utf-8",
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  const safeName = event.title
    .replace(/[^\wа-яё-]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()

  link.href = url
  link.download = `${safeName || "event"}.ics`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function EventCard({
  event,
  isPast = false,
  index = 0,
}: {
  event: PubEvent
  isPast?: boolean
  index?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 3) * 0.1 }}
      className={`group relative flex flex-col rounded-2xl overflow-hidden border transition-all duration-300 ${
        isPast
          ? "bg-forest-dark/30 border-gold/10 opacity-75 hover:opacity-100"
          : "bg-forest-dark/50 border-gold/20 hover:border-gold/50 hover:shadow-[0_12px_40px_-8px_rgba(97,24,32,0.8)]"
      }`}
    >
      {event.image && (
        <Link
          to={`/events/${event.id}`}
          aria-label={`Подробнее о событии: ${event.title}`}
          className="relative block aspect-[16/9] overflow-hidden border-b-2 border-gold/20"
        >
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-700 ${
              isPast
                ? "grayscale group-hover:scale-105"
                : "group-hover:scale-110"
            }`}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {isPast ? (
            <div className="absolute top-3 right-3 bg-burgundy text-gold-light text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm shadow-lg">
              Событие прошло
            </div>
          ) : (
            <div className="absolute top-3 left-3 bg-gold text-forest-dark text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm shadow-md">
              Скоро
            </div>
          )}
        </Link>
      )}

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-3 mb-2">
          <Link
            to={`/events/${event.id}`}
            className="text-gold text-sm font-bold uppercase tracking-wider hover:text-gold-light transition-colors"
          >
            {formatEventDate(event.starts_at)}
          </Link>

          {!isPast && (
            <button
              type="button"
              onClick={() => downloadCalendarEvent(event)}
              title="Добавить в календарь"
              aria-label={`Добавить событие «${event.title}» в календарь`}
              className="relative z-10 shrink-0 p-2 text-gold/70 hover:text-gold hover:bg-gold/10 rounded-full transition-all duration-300"
            >
              <CalendarPlus size={19} strokeWidth={1.8} />
            </button>
          )}
        </div>

        <Link
          to={`/events/${event.id}`}
          className="flex flex-col flex-1 group/content"
        >
          <h3
            className={`text-xl font-display font-bold mb-3 transition-colors ${
              isPast
                ? "text-offwhite-dim group-hover/content:text-gold"
                : "text-offwhite group-hover/content:text-gold"
            }`}
          >
            {event.title}
          </h3>

          {event.description && (
            <p className="text-offwhite-dim text-sm leading-relaxed line-clamp-3">
              {event.description}
            </p>
          )}

          <span className="mt-5 inline-flex items-center gap-2 text-gold text-xs font-bold uppercase tracking-wider transition-all group-hover/content:gap-3">
            Подробнее
            <ArrowLeft size={14} className="rotate-180" />
          </span>
        </Link>
      </div>
    </motion.div>
  )
}

// Страница подробного просмотра события
export function EventDetails() {
  const { id } = useParams<{ id: string }>()
  const { data: events, loading, failed } = useApi<PubEvent[]>("/api/events/")

  const eventId = Number(id)
  const event = events?.find((item) => item.id === eventId)

  const isPast = event
    ? new Date(event.starts_at).getTime() < Date.now()
    : false

  return (
    <FormulaBackdrop>
      <div className="relative pt-32 pb-24 px-4 sm:px-6 max-w-5xl mx-auto z-10 min-h-screen">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-gold/80 hover:text-gold uppercase text-xs font-bold tracking-wider transition-colors mb-10"
        >
          <ArrowLeft size={16} />
          Вернуться к афише
        </Link>

        {loading && (
          <Loader2
            className="mx-auto text-gold animate-spin my-20"
            size={40}
          />
        )}

        {failed && (
          <div className="text-center py-20">
            <CalendarX size={48} className="mx-auto text-gold/50 mb-5" />
            <h1 className="text-2xl font-display text-offwhite mb-3">
              Не удалось загрузить событие
            </h1>
            <p className="text-offwhite-dim">
              Проверьте подключение и попробуйте ещё раз.
            </p>
          </div>
        )}

        {!loading && !failed && !event && (
          <div className="text-center py-20">
            <CalendarX size={56} className="mx-auto text-gold/50 mb-6" />
            <h1 className="text-3xl md:text-4xl font-display text-gold mb-4">
              СОБЫТИЕ НЕ НАЙДЕНО
            </h1>
            <p className="text-offwhite-dim mb-8">
              Возможно, событие было удалено или больше не опубликовано.
            </p>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-7 py-3 bg-gold text-forest-dark font-bold uppercase text-sm rounded-sm hover:bg-gold-light transition-colors"
            >
              Вернуться к афише
            </Link>
          </div>
        )}

        {!loading && !failed && event && (
          <motion.article
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full min-w-0"
          >
            {event.image && (
              <div className="relative aspect-[16/9] md:aspect-[2/1] overflow-hidden rounded-2xl border border-gold/20 mb-12">
                <img
                  src={event.image}
                  alt={event.title}
                  className={`w-full h-full object-cover ${
                    isPast ? "grayscale" : ""
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                <div
                  className={`absolute top-5 left-5 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-sm ${
                    isPast
                      ? "bg-burgundy text-gold-light"
                      : "bg-gold text-forest-dark"
                  }`}
                >
                  {isPast ? "Событие прошло" : "Предстоящее событие"}
                </div>
              </div>
            )}

            <div className="w-full max-w-3xl mx-auto min-w-0 px-1 sm:px-0">
              {/* Дата и статус */}
              <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
                <div className="inline-flex items-center gap-2 text-gold">
                  <CalendarDays size={19} className="shrink-0" />
                  <span className="text-sm font-bold uppercase tracking-wider">
                    {formatEventDate(event.starts_at)}
                  </span>
                </div>

                {isPast && (
                  <span className="text-xs uppercase tracking-wider text-offwhite-dim">
                    Архив
                  </span>
                )}
              </div>

              {/* Заголовок */}
              <h1 className="w-full text-3xl sm:text-4xl md:text-6xl font-display font-bold text-gold leading-tight mb-8 text-center break-words [overflow-wrap:anywhere]">
                {event.title}
              </h1>

              {/* Декоративный разделитель */}
              <div className="w-full h-px mb-9 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

              {/* Описание */}
              {event.description ? (
                <div className="w-full min-w-0 text-left text-offwhite-dim text-base md:text-lg leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {event.description}
                </div>
              ) : (
                <p className="text-center text-offwhite-dim text-base leading-relaxed">
                  Подробности этого события скоро появятся.
                </p>
              )}

              {/* Кнопка календаря */}
              {!isPast && (
                <div className="flex justify-center mt-10">
                  <button
                    type="button"
                    onClick={() => downloadCalendarEvent(event)}
                    className="inline-flex items-center justify-center gap-3 px-6 py-3 border border-gold/50 text-gold font-bold uppercase text-xs tracking-wider rounded-sm hover:bg-gold hover:text-forest-dark transition-all duration-300"
                  >
                    <CalendarPlus size={18} />
                    Добавить в календарь
                  </button>
                </div>
              )}

              {/* Возврат к афише */}
              <div className="mt-16 pt-8 border-t border-gold/10">
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 text-gold hover:text-gold-light uppercase text-xs font-bold tracking-wider transition-colors"
                >
                  <ArrowLeft size={16} />
                  Все события
                </Link>
              </div>
            </div>
          </motion.article>
        )}
      </div>
    </FormulaBackdrop>
  )
}

export function Events() {
  const { data: events, loading, failed } = useApi<PubEvent[]>("/api/events/")

  const now = new Date()

  const futureEvents =
    events?.filter((e) => new Date(e.starts_at) >= now) || []

  const pastEvents =
    events
      ?.filter((e) => new Date(e.starts_at) < now)
      .sort(
        (a, b) =>
          new Date(b.starts_at).getTime() -
          new Date(a.starts_at).getTime(),
      ) || []

  return (
    <FormulaBackdrop>
      <div className="relative pt-32 pb-24 px-6 max-w-6xl mx-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-display text-gold mb-4 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] tracking-widest">
            АФИША
          </h1>

          <p className="text-offwhite-dim text-lg md:text-xl drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] tracking-wide">
            Особые вечера для ценителей вкуса и хорошей мысли.
          </p>
        </motion.div>

        {loading && (
          <Loader2
            className="mx-auto text-gold animate-spin my-12"
            size={40}
          />
        )}

        {failed && (
          <p className="text-center text-offwhite-dim text-lg drop-shadow-md py-12">
            Не удалось загрузить события. Попробуйте обновить страницу.
          </p>
        )}

        {!loading && !failed && events && events.length === 0 && (
          <div className="text-center py-20 bg-forest-dark/60 border border-gold/10 rounded-2xl max-w-2xl mx-auto backdrop-blur-sm">
            <CalendarX
              size={48}
              className="mx-auto text-gold/50 mb-4 drop-shadow-md"
            />
            <p className="text-offwhite-dim text-lg">
              Пока нет ни одного события.
            </p>
          </div>
        )}

        {!loading && !failed && futureEvents.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-3xl font-display text-offwhite uppercase tracking-wider">
                Ближайшие события
              </h2>
              <div className="flex-1 h-[1px] bg-gold/20" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {futureEvents.map((event, i) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isPast={false}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}

        {!loading && !failed && pastEvents.length > 0 && (
          <div>
            <div className="flex items-center gap-4 mb-8 opacity-70">
              <Clock className="text-offwhite-dim" size={24} />

              <h2 className="text-2xl font-display text-offwhite-dim uppercase tracking-wider">
                Архив событий
              </h2>

              <div className="flex-1 h-[1px] bg-offwhite-dim/20" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event, i) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isPast={true}
                  index={i}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </FormulaBackdrop>
  )
}