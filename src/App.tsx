import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft,
  ChevronRight, Clock3, CreditCard, Instagram, MapPin, Menu, Phone, Scissors,
  Sparkles, X,
} from 'lucide-react'
import {
  barbers, galleryPhotos, initialSalonData, salonPhoto, services,
  type Barber, type Booking, type CallbackRequest, type Customer, type SalonData, type Service,
} from './data/salon'

const STORAGE_KEY = 'noir-studio-visitors-v1'
const timeSlots = ['09:00', '10:00', '11:30', '13:00', '14:30', '16:00', '17:30']
const toISODate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const formatDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
const formatShortDate = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric' })
const formatMoney = (amount: number) => `${amount.toLocaleString('uk-UA')} грн`
const makeId = () => Math.random().toString(36).slice(2, 10)
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

function readSalonData(): SalonData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return initialSalonData
    const parsed = JSON.parse(saved) as Partial<SalonData>
    return { bookings: parsed.bookings ?? initialSalonData.bookings, callbackRequests: parsed.callbackRequests ?? [] }
  } catch {
    return initialSalonData
  }
}

function App() {
  const [data, setData] = useState<SalonData>(readSalonData)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingSeed, setBookingSeed] = useState<{ barberId?: string; serviceId?: string }>({})
  const [profile, setProfile] = useState<Barber | null>(null)
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [notification, setNotification] = useState('')

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }, [data])
  useEffect(() => {
    if (!notification) return
    const timer = window.setTimeout(() => setNotification(''), 3600)
    return () => window.clearTimeout(timer)
  }, [notification])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setBookingOpen(false); setProfile(null); setLightbox(null); setPaymentOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const updateData = (updater: (current: SalonData) => SalonData) => setData(current => updater(current))
  const openBooking = (barber?: Barber, service?: Service) => {
    setBookingSeed({ barberId: barber?.id, serviceId: service?.id })
    setBookingOpen(true)
  }
  const activeRanges = Array.from(new Set(barbers.map(barber => `${barber.schedule.openTime} — ${barber.schedule.closeTime}`))).join(' · ')
  const saveCallback = (name: string, phone: string) => {
    const request: CallbackRequest = { id: makeId(), name, phone, createdAt: new Date().toISOString() }
    updateData(current => ({ ...current, callbackRequests: [...current.callbackRequests, request] }))
    setNotification('Дякуємо! Ваш запит збережено в цьому браузері.')
  }

  return <>
    <Header mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} onBook={() => openBooking()} onPayment={() => setPaymentOpen(true)} />
    <main>
      <Hero onBook={() => openBooking()} />

      <section className="intro-strip page-wrap" aria-label="Про NOIR STUDIO">
        <div><strong>4</strong><span>майстри своєї справи</span></div><div><strong>5</strong><span>днів роботи щотижня</span></div><div><strong>7</strong><span>послуг для вашого стилю</span></div><p>Ваш час.<br />Ваш стиль.</p>
      </section>

      <section className="section services-section" id="services"><div className="page-wrap">
        <SectionHeading number="01" title="Послуги" note="Дбайливі ритуали та точна робота з формою." />
        <Services onBook={service => openBooking(undefined, service)} />
      </div></section>

      <Specialists onOpen={setProfile} onBook={() => openBooking()} />

      <section className="manifesto"><img src={salonPhoto} alt="Деталі інтерʼєру NOIR STUDIO" /><div className="manifesto-overlay" /><div className="manifesto-copy"><span className="eyebrow light-eyebrow"><span className="eyebrow-line" /> NOIR STUDIO · ПРО ТЕ, ЯК ВИ СЕБЕ ВІДЧУВАЄТЕ</span><h2>Впевненість<br /><em>у кожній деталі.</em></h2><p>Ми створили місце, де майстерність і увага до вас зустрічаються в одному кріслі.</p></div><div className="manifesto-mark">N<span>.</span></div></section>

      <Gallery onOpen={setLightbox} />

      <section className="callback-section" id="callback"><div className="page-wrap callback-layout"><div><span className="eyebrow"><span className="eyebrow-line" /> МИ НА ЗВʼЯЗКУ</span><h2>Не знайшли<br />зручний час?</h2><p>Залиште свій номер телефону, і ми зателефонуємо вам найближчим часом.</p></div><CallbackForm onSubmit={saveCallback} /></div></section>

      <section className="contacts-section page-wrap" id="contact"><div className="contacts-main"><SectionHeading number="04" title="Контакти" note="Будемо раді бачити вас у NOIR STUDIO." /><div className="contact-details">
        <div><MapPin size={17} /><p><small>АДРЕСА</small>Київ, вул. Хрещатик, 22</p></div>
        <div><Phone size={17} /><p><small>ТЕЛЕФОН</small><a href="tel:+380670000000">+380 67 000 00 00</a></p></div>
        <div><Clock3 size={17} /><p><small>ГОДИНИ РОБОТИ</small>{activeRanges}<br /><span>Понеділок — пʼятниця</span></p></div>
        <div><Instagram size={17} /><p><small>INSTAGRAM</small><a href="https://instagram.com/noir.studio.kyiv" target="_blank" rel="noreferrer">@noir.studio.kyiv <ArrowUpRight size={12} /></a></p></div>
        <div><CreditCard size={17} /><p><small>EMAIL</small><a href="mailto:hello@noirstudio.ua">hello@noirstudio.ua</a></p></div>
      </div></div><div className="map-placeholder"><div className="map-lines" /><div className="map-pin"><MapPin size={20} fill="currentColor" /></div><span className="map-label">NOIR STUDIO · КИЇВ</span><a href="https://www.google.com/maps/search/?api=1&query=Khreshchatyk+22+Kyiv" target="_blank" rel="noreferrer">Відкрити Google Maps <ArrowUpRight size={14} /></a></div></section>
    </main>
    <Footer onBook={() => openBooking()} />
    {bookingOpen && <BookingModal key={`${bookingSeed.barberId ?? ''}-${bookingSeed.serviceId ?? ''}`} data={data} updateData={updateData} prefill={bookingSeed} onClose={() => setBookingOpen(false)} />}
    {profile && <BarberProfile barber={profile} onClose={() => setProfile(null)} onBook={() => { setProfile(null); openBooking(profile) }} onImage={setLightbox} />}
    {lightbox && <Lightbox src={lightbox} onClose={() => setLightbox(null)} />}
    {paymentOpen && <PaymentModal onClose={() => setPaymentOpen(false)} />}
    {notification && <div className="toast" role="status"><Check size={17} /> {notification}</div>}
  </>
}

function Header({ mobileMenu, setMobileMenu, onBook, onPayment }: { mobileMenu: boolean; setMobileMenu: (open: boolean) => void; onBook: () => void; onPayment: () => void }) {
  const navigate = (id: string) => { setMobileMenu(false); scrollTo(id) }
  return <header className="site-header"><div className="header-inner page-wrap">
    <button className="brand brand-button" onClick={() => navigate('home')}>NOIR STUDIO<span>HAIR · STYLE · CARE</span></button>
    <nav className={mobileMenu ? 'main-nav nav-open' : 'main-nav'} aria-label="Головна навігація">
      <button onClick={() => navigate('home')}>Головна</button><button onClick={() => navigate('services')}>Послуги</button><button onClick={() => navigate('masters')}>Майстри</button><button onClick={() => navigate('gallery')}>Галерея</button><button onClick={() => navigate('contact')}>Контакти</button>
    </nav>
    <div className="header-actions"><span className="language-button" aria-label="Мова сайту: українська">UA <ChevronDown size={12} /></span><button className="pay-wordmark" onClick={onPayment}><span>G</span> Pay</button><button className="button button-dark header-book" onClick={() => { setMobileMenu(false); onBook() }}>Записатися <ArrowUpRight size={15} /></button><button className="mobile-toggle" aria-label={mobileMenu ? 'Закрити меню' : 'Відкрити меню'} onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button></div>
  </div></header>
}

function Hero({ onBook }: { onBook: () => void }) {
  return <section className="hero" id="home"><img className="hero-image" src={salonPhoto} alt="Світлий інтерʼєр NOIR STUDIO" /><div className="hero-shade" />
    <div className="hero-content page-wrap"><span className="eyebrow light-eyebrow"><span className="eyebrow-line" /> КИЇВ · ПРОСТІР ВАШОГО СТИЛЮ</span><h1>Стиль починається<br /><em>з деталей.</em></h1><p>Професійний догляд, сучасні техніки та майстри, які розуміють ваш стиль.</p>
      <div className="hero-actions"><button className="button button-white" onClick={onBook}>Записатися <ArrowUpRight size={16} /></button><button className="text-link light-link" onClick={() => scrollTo('masters')}>Наші майстри <ArrowDown size={15} /></button></div>
    </div><div className="hero-bottom page-wrap"><span>NOIR STUDIO · КИЇВ</span><span>01 — 04</span></div>
  </section>
}

function Specialists({ onOpen, onBook }: { onOpen: (barber: Barber) => void; onBook: () => void }) {
  return <section className="section masters-section" id="masters"><div className="page-wrap"><SectionHeading number="02" title="Майстри" note="Знайомтесь із тими, хто створює ваш образ." />
    <div className="masters-grid">{barbers.map((barber, index) => <SpecialistCard key={barber.id} barber={barber} index={index} onOpen={() => onOpen(barber)} />)}</div>
    <div className="master-cta"><span>Знайдіть майстра, який відчуває ваш стиль.</span><button className="button button-dark" onClick={onBook}>Обрати час <ArrowUpRight size={16} /></button></div>
  </div></section>
}

function Gallery({ onOpen }: { onOpen: (src: string) => void }) {
  return <section className="section gallery-section" id="gallery"><div className="page-wrap"><SectionHeading number="03" title="Атмосфера студії" note="Простір, люди та моменти між ними." />
    <div className="gallery-grid">{galleryPhotos.map((item, index) => <button className={`gallery-item ${item.className}`} key={`${item.src}-${index}`} onClick={() => onOpen(item.src)} aria-label={`Відкрити фото: ${item.label}`}><img src={item.src} alt={item.label} loading="lazy" /><span>{item.label}</span><span className="gallery-zoom"><ArrowUpRight size={18} /></span></button>)}</div>
  </div></section>
}

function SectionHeading({ number, title, note }: { number: string; title: string; note: string }) {
  return <div className="section-heading"><span className="section-number">{number} / NOIR</span><h2>{title}</h2><p>{note}</p></div>
}

function Services({ onBook }: { onBook: (service: Service) => void }) {
  return <div className="service-categories">{(['ЧОЛОВІЧИЙ ЗАЛ', 'ЖІНОЧИЙ ЗАЛ'] as const).map((category, categoryIndex) => <section className="service-category" key={category}>
    <div className="service-category-title"><span>0{categoryIndex + 1}</span><h3>{category}</h3><span>{services.filter(service => service.category === category).length} ПОСЛУГИ</span></div>
    <div className="services-grid">{services.filter(service => service.category === category).map((service, index) => <article className="service-card" key={service.id}>
      <div className="service-top"><span className="service-index">0{index + 1}</span><span className="service-icon"><Scissors size={17} strokeWidth={1.5} /></span></div>
      <h4>{service.name}</h4><p>{service.description}</p>
      <div className="service-meta"><span>{service.id === 's7' ? 'від ' : ''}{formatMoney(service.price)}</span><span><Clock3 size={14} /> {service.duration} хв</span></div>
      <button className="service-action" onClick={() => onBook(service)}>Обрати послугу <ArrowUpRight size={16} /></button>
    </article>)}</div>
  </section>)}</div>
}

function SpecialistCard({ barber, index, onOpen }: { barber: Barber; index: number; onOpen: () => void }) {
  return <article className="master-card"><button className="master-photo-wrap" onClick={onOpen} aria-label={`Відкрити профіль ${barber.name}`}><img src={barber.photo} alt={barber.name} loading="lazy" /><span className="photo-arrow"><ArrowUpRight size={19} /></span><span className="master-number">0{index + 1}</span></button>
    <div className="master-info"><div><h3>{barber.name}</h3><p>{barber.specialty} <span>·</span> {barber.experience}</p></div><span className="master-price">від {formatMoney(barber.startingPrice)}</span></div>
    <button className="underlined-link" onClick={onOpen}>Переглянути профіль <ArrowRight size={15} /></button>
  </article>
}

function BarberProfile({ barber, onClose, onBook, onImage }: { barber: Barber; onClose: () => void; onBook: () => void; onImage: (src: string) => void }) {
  const offeredServices = services.filter(service => service.barberIds.includes(barber.id))
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="profile-modal modal-panel" role="dialog" aria-modal="true" aria-label={`Профіль майстра ${barber.name}`}>
    <button className="modal-close" onClick={onClose} aria-label="Закрити профіль"><X /></button><div className="profile-image"><img src={barber.photo} alt={barber.name} /><span className="image-caption">NOIR STUDIO · КИЇВ</span></div>
    <div className="profile-content"><span className="eyebrow"><span className="eyebrow-line" /> {barber.specialty}</span><h2>{barber.name}</h2><p className="profile-bio">{barber.biography}</p>
      <div className="profile-facts"><span><small>ДОСВІД</small>{barber.experience}</span><span><small>ПОСЛУГИ</small>від {formatMoney(barber.startingPrice)}</span></div>
      <h3 className="profile-subtitle">Послуги майстра</h3><div className="profile-services">{offeredServices.map(service => <div key={service.id}><span>{service.name}</span><span>{service.id === 's7' ? 'від ' : ''}{formatMoney(service.price)}</span></div>)}</div>
      <h3 className="profile-subtitle">Портфоліо</h3><div className="portfolio-grid">{barber.portfolio.map((src, index) => <button key={`${src}-${index}`} onClick={() => onImage(src)} aria-label={`Фото роботи ${index + 1}`}><img src={src} alt={`Робота майстра ${barber.name}`} loading="lazy" /></button>)}</div>
      <button className="button button-dark profile-book" onClick={onBook}>Записатися до майстра <ArrowUpRight size={16} /></button>
    </div>
  </section></div>
}

function CallbackForm({ onSubmit }: { onSubmit: (name: string, phone: string) => void }) {
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const values = new FormData(form); onSubmit(String(values.get('name')), String(values.get('phone'))); form.reset() }
  return <form className="callback-form" onSubmit={submit}><label>Ваше імʼя<input required name="name" placeholder="Як до вас звертатися?" /></label><label>Номер телефону<input required name="phone" type="tel" autoComplete="tel" placeholder="+380 00 000 00 00" /></label><button className="button button-dark" type="submit">Передзвоніть мені <ArrowUpRight size={16} /></button><span>Запит зберігається лише у вашому браузері.</span></form>
}

function BookingModal({ data, updateData, prefill, onClose }: { data: SalonData; updateData: (updater: (current: SalonData) => SalonData) => void; prefill: { barberId?: string; serviceId?: string }; onClose: () => void }) {
  const initialService = prefill.serviceId ? services.find(service => service.id === prefill.serviceId) : undefined
  const initialBarber = prefill.barberId ?? initialService?.barberIds[0] ?? ''
  const [step, setStep] = useState(1)
  const [barberId, setBarberId] = useState(initialBarber)
  const [serviceIds, setServiceIds] = useState<string[]>(prefill.serviceId ? [prefill.serviceId] : [])
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [customer, setCustomer] = useState<Customer>({ name: '', phone: '', comment: '' })
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1) })
  const [paymentMethod, setPaymentMethod] = useState<'studio' | 'gpay'>('studio')
  const [showPayment, setShowPayment] = useState(false)
  const today = toISODate(new Date())
  const barber = barbers.find(item => item.id === barberId)
  const selectedServices = services.filter(service => serviceIds.includes(service.id))
  const availableServices = services.filter(service => service.barberIds.includes(barberId))
  const total = selectedServices.reduce((sum, service) => sum + service.price, 0)
  const duration = selectedServices.reduce((sum, service) => sum + service.duration, 0)

  const dateIsOpen = (value: string) => {
    if (!barber || value < today) return false
    const weekday = new Date(`${value}T12:00:00`).getDay()
    return !barber.schedule.closedDays.includes(weekday)
  }
  const serviceDuration = (ids: string[]) => services.filter(service => ids.includes(service.id)).reduce((sum, service) => sum + service.duration, 0)
  const timeAsMinutes = (value: string) => { const [hours, minutes] = value.split(':').map(Number); return hours * 60 + minutes }
  const conflictsWithBooking = (slot: string, day = date) => {
    if (!barber || !day) return true
    const newStart = timeAsMinutes(slot)
    const newEnd = newStart + duration
    return data.bookings.some(existing => {
      if (existing.barberId !== barber.id || existing.date !== day || existing.status === 'cancelled') return false
      const oldStart = timeAsMinutes(existing.time)
      const oldEnd = oldStart + serviceDuration(existing.serviceIds)
      return newStart < oldEnd && oldStart < newEnd
    })
  }
  const slotUnavailable = (slot: string) => {
    if (!barber || !date || !dateIsOpen(date)) return true
    const now = new Date()
    const elapsedToday = date === today && timeAsMinutes(slot) <= now.getHours() * 60 + now.getMinutes()
    return elapsedToday || timeAsMinutes(slot) < timeAsMinutes(barber.schedule.openTime) || timeAsMinutes(slot) + duration > timeAsMinutes(barber.schedule.closeTime) || conflictsWithBooking(slot)
  }

  const selectBarber = (id: string) => {
    setBarberId(id)
    setServiceIds(current => current.filter(serviceId => services.find(service => service.id === serviceId)?.barberIds.includes(id)))
    setDate('')
    setTime('')
  }
  const toggleService = (id: string) => {
    setServiceIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
    setTime('')
  }
  const nextStep = () => {
    if ((step === 1 && !barberId) || (step === 2 && !serviceIds.length) || (step === 3 && !date) || (step === 4 && (!time || slotUnavailable(time)))) return
    setStep(value => Math.min(5, value + 1))
  }
  const daysInMonth = () => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const mondayOffset = (first.getDay() + 6) % 7
    return [...Array<Date | null>(mondayOffset).fill(null), ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))]
  }
  const currentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  const maxMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
  const monthLabel = month.toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!barber || !date || !time || !serviceIds.length || slotUnavailable(time)) { setStep(4); setTime(''); return }
    const booking: Booking = { id: makeId(), barberId, serviceIds, date, time, customer, paymentMethod, status: 'confirmed', createdAt: new Date().toISOString() }
    updateData(current => ({ ...current, bookings: [...current.bookings, booking] }))
    setConfirmedBooking(booking)
  }

  return <div className="modal-backdrop booking-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="booking-modal modal-panel" role="dialog" aria-modal="true" aria-label="Записатися до майстра">
    <aside className="booking-side"><button className="brand brand-button" onClick={onClose}>NOIR STUDIO<span>ЗАПИС НА ПОСЛУГУ</span></button><div className="booking-progress">{['Майстер', 'Послуги', 'Дата', 'Час', 'Контакти'].map((label, index) => <div key={label} className={step >= index + 1 ? 'progress-item is-active' : 'progress-item'}><span>{step > index + 1 ? <Check size={14} /> : `0${index + 1}`}</span><label>{label}</label></div>)}</div><div className="booking-side-note"><Sparkles size={16} /><span>Ваш стиль.<br />Ваш час.</span></div></aside>
    <div className="booking-main"><button className="modal-close" onClick={onClose} aria-label="Закрити запис"><X /></button>
      {confirmedBooking ? <BookingSuccess booking={confirmedBooking} onClose={onClose} onPay={() => setShowPayment(true)} /> : <>
        <div className="booking-topline"><span>КРОК 0{step} / 05</span><span>NOIR STUDIO</span></div>
        {step === 1 && <div className="booking-step"><span className="eyebrow"><span className="eyebrow-line" /> ВАШ МАЙСТЕР</span><h2>Оберіть спеціаліста</h2><p className="step-note">Кожен майстер — свій погляд на стиль.</p><div className="choose-barber-list">{barbers.map(item => <button key={item.id} className={item.id === barberId ? 'choose-barber selected' : 'choose-barber'} onClick={() => selectBarber(item.id)}><img src={item.photo} alt="" /><span><strong>{item.name}</strong><small>{item.specialty} · від {formatMoney(item.startingPrice)}</small></span><span className="select-check">{item.id === barberId && <Check size={13} />}</span></button>)}</div></div>}
        {step === 2 && <div className="booking-step"><span className="eyebrow"><span className="eyebrow-line" /> ВАШ РИТУАЛ</span><h2>Оберіть послуги</h2><p className="step-note">Можна обрати кілька послуг.</p><div className="choose-service-list">{availableServices.map(service => <button key={service.id} className={serviceIds.includes(service.id) ? 'choose-service selected' : 'choose-service'} onClick={() => toggleService(service.id)}><span className="check-box">{serviceIds.includes(service.id) && <Check size={13} />}</span><span className="choose-service-name"><strong>{service.name}</strong><small>{service.duration} хв</small></span><b>{service.id === 's7' ? 'від ' : ''}{formatMoney(service.price)}</b></button>)}</div><div className="selection-total"><span>{selectedServices.length} послуг · {duration} хв</span><strong>{formatMoney(total)}</strong></div></div>}
        {step === 3 && <div className="booking-step"><span className="eyebrow"><span className="eyebrow-line" /> ЗРУЧНИЙ ДЕНЬ</span><h2>Оберіть дату</h2><p className="step-note">Доступні дати впродовж наступних 30 днів.</p><Calendar monthLabel={monthLabel} today={today} selectedDate={date} days={daysInMonth()} canGoBack={month.getTime() > currentMonth.getTime()} canGoForward={month.getTime() < maxMonth.getTime()} isDateOpen={dateIsOpen} onChoose={value => { setDate(value); setTime('') }} onBack={() => setMonth(value => new Date(value.getFullYear(), value.getMonth() - 1, 1))} onForward={() => setMonth(value => new Date(value.getFullYear(), value.getMonth() + 1, 1))} /><div className="calendar-caption"><span><i /> Вільний для запису день</span><span>Графік: {barber?.schedule.openTime} — {barber?.schedule.closeTime}</span></div></div>}
        {step === 4 && <div className="booking-step"><span className="eyebrow"><span className="eyebrow-line" /> ВАШ ЧАС</span><h2>Оберіть годину</h2><p className="step-note">{date ? formatDate(date) : 'Спершу оберіть дату'} · {barber?.name}</p><TimeSlots slots={timeSlots} selected={time} isUnavailable={slotUnavailable} onChoose={setTime} /><div className="time-note"><span className="time-dot" /> Тривалість послуг: {duration} хв. Час перевіряється для обраного майстра.</div></div>}
        {step === 5 && <form className="booking-step customer-step" onSubmit={submit}><span className="eyebrow"><span className="eyebrow-line" /> ЗАЛИШИЛОСЯ ТРОХИ</span><h2>Ваші контакти</h2><p className="step-note">Після підтвердження запис буде збережений у цьому браузері.</p><label>Імʼя<input required autoComplete="name" value={customer.name} onChange={event => setCustomer(current => ({ ...current, name: event.target.value }))} placeholder="Ваше імʼя" /></label><label>Номер телефону<input required type="tel" autoComplete="tel" value={customer.phone} onChange={event => setCustomer(current => ({ ...current, phone: event.target.value }))} placeholder="+380 00 000 00 00" /></label><label>Коментар <small>(необовʼязково)</small><textarea value={customer.comment} onChange={event => setCustomer(current => ({ ...current, comment: event.target.value }))} placeholder="Побажання до візиту" rows={2} /></label><PaymentChoice selected={paymentMethod} onSelect={setPaymentMethod} /><BookingSummary barber={barber} selectedServices={selectedServices} date={date} time={time} total={total} /></form>}
        <div className="booking-controls">{step > 1 && <button className="back-button" onClick={() => setStep(value => value - 1)}><ArrowLeft size={16} /> Назад</button>}{step < 5 ? <button className="button button-dark" onClick={nextStep} disabled={(step === 1 && !barberId) || (step === 2 && !serviceIds.length) || (step === 3 && !date) || (step === 4 && (!time || slotUnavailable(time)))}>Продовжити <ArrowRight size={16} /></button> : <button className="button button-dark" onClick={() => document.querySelector<HTMLFormElement>('.customer-step')?.requestSubmit()}>Підтвердити запис <ArrowUpRight size={16} /></button>}</div>
      </>}
    </div>
    {showPayment && <PaymentModal onClose={() => setShowPayment(false)} />}
  </section></div>
}

function Calendar({ monthLabel, today, selectedDate, days, canGoBack, canGoForward, isDateOpen, onChoose, onBack, onForward }: { monthLabel: string; today: string; selectedDate: string; days: (Date | null)[]; canGoBack: boolean; canGoForward: boolean; isDateOpen: (date: string) => boolean; onChoose: (date: string) => void; onBack: () => void; onForward: () => void }) {
  const maxDate = new Date(); maxDate.setDate(maxDate.getDate() + 30)
  const maxValue = toISODate(maxDate)
  return <div className="calendar"><div className="calendar-head"><button disabled={!canGoBack} onClick={onBack} aria-label="Попередній місяць"><ChevronLeft size={18} /></button><strong>{monthLabel}</strong><button disabled={!canGoForward} onClick={onForward} aria-label="Наступний місяць"><ChevronRight size={18} /></button></div><div className="calendar-grid">{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map(day => <span className="calendar-weekday" key={day}>{day}</span>)}{days.map((day, index) => { if (!day) return <span className="calendar-empty" key={`empty-${index}`} />; const value = toISODate(day); const disabled = value > maxValue || !isDateOpen(value); return <button key={value} disabled={disabled} className={`${selectedDate === value ? 'day-selected ' : ''}${value === today ? 'day-today' : ''}`} onClick={() => onChoose(value)}>{day.getDate()}</button> })}</div></div>
}

function TimeSlots({ slots, selected, isUnavailable, onChoose }: { slots: string[]; selected: string; isUnavailable: (slot: string) => boolean; onChoose: (slot: string) => void }) {
  return <div className="time-grid">{slots.map(slot => { const unavailable = isUnavailable(slot); return <button key={slot} disabled={unavailable} className={selected === slot ? 'time-selected' : ''} onClick={() => onChoose(slot)}>{slot}{unavailable && <span>недоступно</span>}</button> })}</div>
}

function PaymentChoice({ selected, onSelect }: { selected: 'studio' | 'gpay'; onSelect: (value: 'studio' | 'gpay') => void }) {
  return <fieldset className="payment-choice"><legend>Спосіб оплати</legend><button type="button" className={selected === 'studio' ? 'payment-option payment-option-selected' : 'payment-option'} onClick={() => onSelect('studio')}><span className="radio-mark">{selected === 'studio' && <i />}</span><span><strong>У студії</strong><small>Оплата під час візиту</small></span></button><button type="button" className={selected === 'gpay' ? 'payment-option payment-option-selected' : 'payment-option'} onClick={() => onSelect('gpay')}><span className="radio-mark">{selected === 'gpay' && <i />}</span><span><strong><b className="gpay-g">G</b> Google Pay</strong><small>Демонстрація — оплата не здійснюється</small></span></button></fieldset>
}

function BookingSummary({ barber, selectedServices, date, time, total }: { barber?: Barber; selectedServices: Service[]; date: string; time: string; total: number }) {
  return <div className="summary-card compact-summary"><div><span>МАЙСТЕР</span><strong>{barber?.name ?? '—'}</strong></div><div><span>ПОСЛУГИ</span><strong>{selectedServices.map(service => service.name).join(', ') || '—'}</strong></div><div><span>ДАТА І ЧАС</span><strong>{date ? `${formatShortDate(date)} · ${time}` : '—'}</strong></div><div><span>РАЗОМ</span><strong>{formatMoney(total)}</strong></div></div>
}

function BookingSuccess({ booking, onClose, onPay }: { booking: Booking; onClose: () => void; onPay: () => void }) {
  const bookedBarber = barbers.find(item => item.id === booking.barberId)
  const bookedServices = services.filter(item => booking.serviceIds.includes(item.id))
  const total = bookedServices.reduce((sum, service) => sum + service.price, 0)
  return <div className="booking-success"><div className="success-icon"><Check size={25} /></div><span className="eyebrow"><span className="eyebrow-line" /> NOIR STUDIO</span><h2>Ви успішно<br />записані!</h2><p>Ваш запис збережено лише у цьому браузері. Працівники салону не отримують це повідомлення.</p><div className="summary-card"><div><span>МАЙСТЕР</span><strong>{bookedBarber?.name}</strong></div><div><span>ПОСЛУГИ</span><strong>{bookedServices.map(item => item.name).join(', ')}</strong></div><div><span>ДАТА І ЧАС</span><strong>{formatDate(booking.date)} · {booking.time}</strong></div><div><span>ОПЛАТА</span><strong>{booking.paymentMethod === 'gpay' ? 'Google Pay · демонстрація' : 'У студії'}</strong></div><div><span>РАЗОМ</span><strong>{formatMoney(total)}</strong></div></div>{booking.paymentMethod === 'gpay' && <button className="pay-sim-link" onClick={onPay}><CreditCard size={17} /><span>Google Pay <small>Оплата симулюється · кошти не списуються</small></span><ArrowUpRight size={16} /></button>}<button className="button button-dark full-button" onClick={onClose}>Завершити <ArrowRight size={16} /></button></div>
}

function PaymentModal({ onClose }: { onClose: () => void }) {
  const [paid, setPaid] = useState(false)
  return <div className="modal-backdrop payment-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="payment-modal modal-panel" role="dialog" aria-modal="true" aria-label="Демонстрація Google Pay"><button className="modal-close" onClick={onClose} aria-label="Закрити"><X /></button>
    {paid ? <><div className="success-icon"><Check size={23} /></div><span className="eyebrow"><span className="eyebrow-line" /> GOOGLE PAY</span><h2>Готово!</h2><p>Успішна оплата симульована. Кошти не списувалися.</p><button className="button button-dark full-button" onClick={onClose}>Завершити <ArrowRight size={16} /></button></> : <><div className="gpay-large"><span>G</span> Pay</div><span className="eyebrow"><span className="eyebrow-line" /> ДЕМОНСТРАЦІЯ</span><h2>Оплата Google Pay</h2><p className="payment-disclaimer">Це візуальна демонстрація. Оплата не здійснюється, карткові дані не запитуються.</p><button className="button button-dark full-button" onClick={() => setPaid(true)}>Симулювати оплату <ArrowUpRight size={16} /></button></>}
  </section></div>
}

function Lightbox({ src, onClose }: { src: string; onClose: () => void }) {
  return <div className="lightbox" onClick={onClose}><button aria-label="Закрити фото" onClick={onClose}><X /></button><img src={src} alt="Збільшене фото NOIR STUDIO" /></div>
}

function Footer({ onBook }: { onBook: () => void }) {
  return <footer className="site-footer"><div className="page-wrap"><div className="footer-main"><button className="brand footer-brand brand-button" onClick={() => scrollTo('home')}>NOIR STUDIO<span>HAIR · STYLE · CARE</span></button><p>Професійний догляд,<br />увага до деталей, ваш стиль.</p><button className="button button-white" onClick={onBook}>Записатися <ArrowUpRight size={16} /></button></div><div className="footer-bottom"><span>© {new Date().getFullYear()} NOIR STUDIO</span><span>КИЇВ · УКРАЇНА</span><button onClick={() => scrollTo('home')}>НА ПОЧАТОК ↑</button></div></div></footer>
}

export default App
