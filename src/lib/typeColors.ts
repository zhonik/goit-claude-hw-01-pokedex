// Кольори бейджів для 18 типів покемонів (класи Tailwind).
// Кожна пара фон/текст має контраст не менше 4,5:1 (WCAG AA для дрібного тексту).
export const typeColors: Record<string, string> = {
  normal: 'bg-stone-600 text-white',
  fire: 'bg-orange-500 text-orange-950',
  water: 'bg-blue-600 text-white',
  electric: 'bg-yellow-400 text-yellow-950',
  grass: 'bg-green-500 text-green-950',
  ice: 'bg-cyan-300 text-cyan-950',
  fighting: 'bg-red-700 text-white',
  poison: 'bg-purple-600 text-white',
  ground: 'bg-amber-700 text-white',
  flying: 'bg-indigo-400 text-indigo-950',
  psychic: 'bg-pink-600 text-white',
  bug: 'bg-lime-500 text-lime-950',
  rock: 'bg-yellow-700 text-white',
  ghost: 'bg-violet-700 text-white',
  dragon: 'bg-indigo-700 text-white',
  // У темній темі сірий бейдж зливався б із темно-синьою карткою: додаємо рамку.
  dark: 'bg-neutral-700 text-white dark:ring-1 dark:ring-neutral-400',
  steel: 'bg-slate-400 text-slate-950',
  fairy: 'bg-pink-300 text-pink-950',
}

export const fallbackTypeColor = 'bg-neutral-600 text-white'
