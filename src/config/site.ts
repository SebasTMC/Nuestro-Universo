export const identity = {
  title: 'Nuestro universo, Solecito',
  subtitle: 'Entre tantas estrellas, qué bonito\nhaber coincidido contigo.',
  friend: 'Danna',
  author: 'Sebastián',
  sun: 'Solecito',
  traveler: 'Tovi',
  moment: '2027-01-01T00:00:00-06:00',
  zone: 'America/Mexico_City',
}
export const quality = {
  high: { particles: 2600, dpr: 1.7, fps: 50 },
  low: { particles: 850, dpr: 1.2, fps: 30 },
}
export const mediaBase = import.meta.env.BASE_URL.replace(/\/?$/, '/')
export const art = (name: string) => mediaBase + 'art/' + name + '.webp'
