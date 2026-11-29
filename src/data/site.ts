import driverImg from '@/assets/images/driver.jpeg'
import heroMod1 from '@/assets/images/gallery/hero_mod1.jpg'
import kartRacer from '@/assets/images/gallery/kart-racer.jpeg'
import racer from '@/assets/images/gallery/racer.jpeg'
import kartTeamMono from '@/assets/images/gallery/kart-team-mono.jpg'
import team from '@/assets/images/gallery/team.jpeg'
import goKart from '@/assets/images/gallery/go-kart.jpg'
import kartRace from '@/assets/images/gallery/kart-race.jpg'
import kartRace2 from '@/assets/images/gallery/kart-race-2.jpg'
import paddock from '@/assets/images/gallery/karting-paddock.jpg'
import kartStart from '@/assets/images/gallery/kart-start.jpg'

export const SITE = {
  brand: 'KARTINGX',
  title: 'KartingX — партнерство, яке рухається вперед',
  description:
    'KartingX — картингова команда, що поєднує спорт, локальну спільноту та бізнес. Станьте партнером команди, за якою стежать.',
  keywords: 'картинг, kartingX, гонки, моторспорт, спонсорство, партнерство',
  nav: [
    { href: '#team', label: 'Команда' },
    { href: '#drivers', label: 'Гонщики' },
    { href: '#sponsors', label: 'Партнерство' },
  ],
  email: 'hello@kartingx.example',
  phone: '+380000000000',
  phoneLabel: '+38 (000) 000-00-00',
}

export const HERO_IMAGE = kartRacer
export const ABOUT_IMAGE = kartTeamMono

export const DRIVERS = [
  { name: 'Гонщик 01', className: 'Юніор', image: driverImg, bio: 'Точна траєкторія та спокій під тиском.' },
  { name: 'Гонщик 02', className: 'Сеньйор', image: driverImg, bio: 'Атакує кожен поворот і читає гонку на кілька кіл уперед.' },
  { name: 'Гонщик 03', className: 'Юніор', image: driverImg, bio: 'Нова генерація, яка вже задає темп.' },
]

export const GALLERY = [
  { src: heroMod1, alt: 'Гонщик KartingX на трасі' },
  { src: kartRacer, alt: 'Гонщик входить у поворот' },
  { src: racer, alt: 'Картинг на гоночній трасі' },
  { src: kartTeamMono, alt: 'Команда перед стартом' },
  { src: team, alt: 'Командна робота в паддоку' },
  { src: goKart, alt: 'Карт на гоночній трасі' },
  { src: kartRace, alt: 'Гонщики змагаються на трасі' },
  { src: kartRace2, alt: 'Гонщики змагаються на трасі' },
  { src: paddock, alt: 'Карти команди в паддоку' },
  { src: kartStart, alt: 'Старт картингової гонки' },
]
