export interface WorkingSchedule {
  openTime: string
  closeTime: string
  closedDays: number[]
}

export interface Barber {
  id: string
  name: string
  specialty: string
  experience: string
  startingPrice: number
  photo: string
  biography: string
  portfolio: string[]
  schedule: WorkingSchedule
}

export interface Service {
  id: string
  category: 'ЧОЛОВІЧИЙ ЗАЛ' | 'ЖІНОЧИЙ ЗАЛ'
  name: string
  description: string
  duration: number
  price: number
  barberIds: string[]
}

export interface Customer {
  name: string
  phone: string
  comment: string
}

export interface Booking {
  id: string
  barberId: string
  serviceIds: string[]
  date: string
  time: string
  customer: Customer
  paymentMethod: 'studio' | 'gpay'
  status: 'confirmed' | 'cancelled'
  createdAt: string
}

export interface CallbackRequest {
  id: string
  name: string
  phone: string
  createdAt: string
}

export interface SalonData {
  bookings: Booking[]
  callbackRequests: CallbackRequest[]
}

const photo = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`
const closedWeekends = [0, 6]

export const barbers: Barber[] = [
  {
    id: 'b1', name: 'Максим Романюк', specialty: 'Барбер', experience: '8 років досвіду', startingPrice: 500,
    photo: photo('photo-1500648767791-00dcc994a43e', 900),
    biography: 'Максим поєднує точність класичної школи з сучасним поглядом на форму. Його стрижки легко носити щодня, а кожен візит починається з уважної розмови про ваш стиль.',
    portfolio: [photo('photo-1621605815971-fbc98d665033'), photo('photo-1599351431202-1e0f0137899a'), photo('photo-1503951914875-452162b0f3f1'), photo('photo-1517832606299-7ae9b720a186')],
    schedule: { openTime: '09:00', closeTime: '19:00', closedDays: closedWeekends },
  },
  {
    id: 'b2', name: 'Софія Мельник', specialty: 'Жіночий перукар', experience: '6 років досвіду', startingPrice: 700,
    photo: photo('photo-1544005313-94ddf0286df2', 900),
    biography: 'Софія вірить у красу, яка відчувається природно. Вона допоможе підібрати форму, що пасує вашому темпу життя, і поділиться простими порадами для домашнього догляду.',
    portfolio: [photo('photo-1524504388940-b1c1722653e1'), photo('photo-1534528741775-53994a69daeb'), photo('photo-1524250502761-1ac6f2e30d43'), photo('photo-1488426862026-3ee34a7d66df')],
    schedule: { openTime: '10:00', closeTime: '18:00', closedDays: closedWeekends },
  },
  {
    id: 'b3', name: 'Марія Савчук', specialty: 'Колорист', experience: '9 років досвіду', startingPrice: 1500,
    photo: photo('photo-1531123897727-8f129e1688ce', 900),
    biography: 'Марія працює з кольором делікатно та усвідомлено: від мʼяких натуральних відтінків до виразних трансформацій. Кожен образ починається з консультації та турботи про якість волосся.',
    portfolio: [photo('photo-1529139574466-a303027c1d8b'), photo('photo-1539109136881-3be0616acf4b'), photo('photo-1515886657613-9f3515b0c78f'), photo('photo-1524504388940-b1c1722653e1')],
    schedule: { openTime: '09:30', closeTime: '18:30', closedDays: closedWeekends },
  },
  {
    id: 'b4', name: 'Данило Гринь', specialty: 'Універсальний майстер', experience: '5 років досвіду', startingPrice: 350,
    photo: photo('photo-1506794778202-cad84cf45f1d', 900),
    biography: 'Данило легко знаходить спільну мову зі стилем кожного гостя. Він працює з чоловічими та жіночими стрижками, укладанням і деталями, що роблять образ цілісним.',
    portfolio: [photo('photo-1503951914875-452162b0f3f1'), photo('photo-1599351431202-1e0f0137899a'), photo('photo-1621605815971-fbc98d665033'), photo('photo-1524504388940-b1c1722653e1')],
    schedule: { openTime: '09:00', closeTime: '18:00', closedDays: closedWeekends },
  },
]

export const services: Service[] = [
  { id: 's1', category: 'ЧОЛОВІЧИЙ ЗАЛ', name: 'Чоловіча стрижка', description: 'Форма, що пасує вашому стилю', duration: 45, price: 500, barberIds: ['b1', 'b4'] },
  { id: 's2', category: 'ЧОЛОВІЧИЙ ЗАЛ', name: 'Стрижка машинкою', description: 'Лаконічна форма та чистий зріз', duration: 30, price: 350, barberIds: ['b1', 'b4'] },
  { id: 's3', category: 'ЧОЛОВІЧИЙ ЗАЛ', name: 'Стрижка бороди', description: 'Чіткі лінії та охайний контур', duration: 30, price: 300, barberIds: ['b1', 'b4'] },
  { id: 's4', category: 'ЧОЛОВІЧИЙ ЗАЛ', name: 'Комплекс стрижка + борода', description: 'Завершений образ за один візит', duration: 75, price: 700, barberIds: ['b1', 'b4'] },
  { id: 's5', category: 'ЖІНОЧИЙ ЗАЛ', name: 'Жіноча стрижка', description: 'Оновлення форми та легкості', duration: 60, price: 700, barberIds: ['b2', 'b4'] },
  { id: 's6', category: 'ЖІНОЧИЙ ЗАЛ', name: 'Укладання', description: 'Фінальний штрих для вашого образу', duration: 45, price: 450, barberIds: ['b2', 'b3', 'b4'] },
  { id: 's7', category: 'ЖІНОЧИЙ ЗАЛ', name: 'Фарбування', description: 'Колір, створений індивідуально', duration: 150, price: 1500, barberIds: ['b3', 'b2'] },
]

const isoDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const nextWeekday = (start: Date) => {
  const date = new Date(start)
  do { date.setDate(date.getDate() + 1) } while (date.getDay() === 0 || date.getDay() === 6)
  return isoDate(date)
}
const sampleDate = nextWeekday(new Date())

export const initialSalonData: SalonData = {
  bookings: [
    { id: 'sample-a', barberId: 'b1', serviceIds: ['s1'], date: sampleDate, time: '10:00', customer: { name: 'Олена', phone: '+380 67 123 45 67', comment: '' }, paymentMethod: 'studio', status: 'confirmed', createdAt: new Date().toISOString() },
    { id: 'sample-b', barberId: 'b2', serviceIds: ['s5'], date: sampleDate, time: '10:00', customer: { name: 'Андрій', phone: '+380 63 555 24 18', comment: '' }, paymentMethod: 'studio', status: 'confirmed', createdAt: new Date().toISOString() },
  ],
  callbackRequests: [],
}

export const galleryPhotos = [
  { src: photo('photo-1521590832167-7bcbfaa6381f'), label: 'Простір, де деталі мають значення', className: 'gallery-large' },
  { src: photo('photo-1621605815971-fbc98d665033'), label: 'Точність чоловічої стрижки', className: '' },
  { src: photo('photo-1524504388940-b1c1722653e1'), label: 'Легкість і форма', className: '' },
  { src: photo('photo-1503951914875-452162b0f3f1'), label: 'Ритуал турботи про себе', className: '' },
  { src: photo('photo-1599351431202-1e0f0137899a'), label: 'Майстерність у кожному русі', className: 'gallery-wide' },
]

export const salonPhoto = photo('photo-1600948836101-f9ffda59d250', 2000)
