# NOTES

Журнал роботи з агентом (Claude Code) над домашнім завданням 1.
Записи про кожну фічу додає агент.

## Feature 1

### Prompt

```
Створи сторінку-каталог з картками Покемонів.
Дані бери з https://pokeapi.co/v2.
Документація API: https://pokeapi.co/v2.
Стек: Ти вже додав стек і чим стилізувати + shadcn використовуй.
Готово, коли видно на сторінці: картки, індикатор завантаження, повідомлення про помилку, і як це перевірити.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.
```

### Plan changes

None

### Plan

#### Feature 1: каталог карток покемонів

##### Context

Домашнє завдання 1 (GoIT, «Агентна розробка з Claude Code»): сторінка-каталог на даних PokeAPI. Зараз у репозиторії `zhonik/goit-claude-hw-01-pokedex` є лише заготовка Vite + React (JavaScript) + Tailwind v4 із заголовком «Pokédex» у `src/App.jsx`. Перша фіча додає сітку карток з даними з API, індикатор завантаження і повідомлення про помилку. Узгоджено з користувачем:

- 20 карток спершу, кнопка «Показати ще» довантажує наступні 20.
- На картці: зображення, ім'я, номер (#001), типи як кольорові бейджі.
- Завантаження показують skeleton-картки, помилку показує shadcn Alert із кнопкою «Спробувати ще».
- Проєкт переходить на TypeScript перед додаванням shadcn/ui.

API: у промпті вказано `https://pokeapi.co/v2`. Справжня базова адреса — `https://pokeapi.co/api/v2`, документація — `https://pokeapi.co/docs/v2`. Беру їх.

##### Кроки

###### 1. NOTES.md (одразу після затвердження плану)

Додати в `NOTES.md` розділ `## Feature 1` з підрозділами `### Prompt`, `### Plan changes`, `### Plan`:
- Prompt: промпт користувача дослівно.
- Plan changes: українською, що користувач просив змінити в плані, або `None`.
- Plan: цей план без змін, заголовки опущені на три рівні (`#` → `####`, `##` → `#####`, `###` → `######`).

###### 2. Перехід на TypeScript

- `npm i -D typescript @types/node`.
- Додати `tsconfig.json` (з references), `tsconfig.app.json` і `tsconfig.node.json` за шаблоном Vite react-ts, з `"baseUrl": "."` і `"paths": { "@/*": ["./src/*"] }`.
- Перейменувати `src/main.jsx` → `src/main.tsx`, `src/App.jsx` → `src/App.tsx`, `vite.config.js` → `vite.config.ts`. Додати `src/vite-env.d.ts`. Оновити `<script src>` в `index.html`.
- У `vite.config.ts` додати alias `@` → `./src`.
- Скрипт `build`: `tsc -b && vite build`. Додати `dist`/`*.tsbuildinfo` у `.gitignore`, якщо їх там немає.

###### 3. shadcn/ui

- `npx shadcn@latest init` (Vite, Tailwind v4, базовий колір neutral). Буде створено `components.json`, `src/lib/utils.ts` (`cn`), а в `src/index.css` з'являться CSS-змінні теми.
- `npx shadcn@latest add card badge button skeleton alert`, файли потраплять у `src/components/ui/`.

###### 4. Дані

- `src/lib/pokeapi.ts`:
  - `API_BASE = import.meta.env.VITE_POKEAPI_URL ?? 'https://pokeapi.co/api/v2'`. Змінна потрібна, щоб перевірити стан помилки, нічого не змінюючи в коді.
  - Типи `Pokemon { id, name, image, types: string[] }` і мінімальні типи відповідей API.
  - `fetchPokemonPage(offset, limit = 20, signal)`: спершу `GET /pokemon?offset&limit`, потім `Promise.all` по `GET /pokemon/{name}` для кожного результату. Зображення береться з `sprites.other['official-artwork'].front_default` із запасним варіантом `sprites.front_default`. Якщо `!res.ok`, функція кидає помилку. Повертає `{ items, hasMore: next !== null }`.
- `src/hooks/usePokemonList.ts`: стан `items`, `status` ('loading' | 'success' | 'error'), `error`, `hasMore`, `loadingMore`, `loadMore()`, `retry()`. Запити скасовуються через AbortController (і в StrictMode). Якщо падає «Показати ще», уже завантажені картки лишаються, а помилка показується під ними.

###### 5. UI

- `src/components/PokemonCard.tsx`: shadcn `Card` із зображенням (`loading="lazy"`, `alt` = ім'я), номером `#001`, ім'ям із великої літери та `Badge` для кожного типу. Кольори типів задає мапа `src/lib/typeColors.ts` (класи Tailwind для 18 типів).
- `src/components/PokemonCardSkeleton.tsx`: такий самий розмір картки, побудований зі `Skeleton`.
- `src/components/PokemonGrid.tsx`: адаптивна сітка (`grid-cols-2 sm:3 md:4 lg:5`).
- `src/App.tsx`: заголовок, далі залежно від стану:
  - перше завантаження: 20 skeleton-карток;
  - помилка першого завантаження: `Alert variant="destructive"` з текстом «Не вдалося завантажити покемонів» і деталями, плюс `Button` «Спробувати ще»;
  - успіх: сітка карток, під нею `Button` «Показати ще» (під час довантаження стан «Завантаження…» і skeleton-картки в кінці сітки). Кнопка ховається, коли `hasMore === false`.
- Текст інтерфейсу українською.

###### 6. README

Оновити розділ «Стек» (TypeScript, shadcn/ui) і відмітити фічу «Картки» в чеклісті.

##### Критичні файли

`src/App.tsx`, `src/lib/pokeapi.ts`, `src/hooks/usePokemonList.ts`, `src/components/PokemonCard.tsx`, `src/components/PokemonCardSkeleton.tsx`, `vite.config.ts`, `tsconfig*.json`, `components.json`, `src/index.css`, `NOTES.md`, `README.md`.

##### Verification

1. `npm run build` (разом з `tsc`) і `npm run lint` проходять без помилок.
2. `npm run dev` і перевірка в браузерній панелі:
   - Під час завантаження видно skeleton-картки (зробити знімок одразу після відкриття сторінки).
   - Потім 20 карток: перша — Bulbasaur, #001, бейджі grass і poison, зображення завантажилось.
   - «Показати ще» додає ще 20 карток (до #040).
   - Консоль без помилок: перевіряю через `read_console_messages`, знайдені помилки наводжу дослівно.
3. Стан помилки: запустити dev-сервер із `VITE_POKEAPI_URL=https://pokeapi.co/api/v2-broken` (адреса, що повертає 404) і переконатися, що з'являються Alert і кнопка «Спробувати ще». Потім повернути звичайний запуск.
4. У звіті користувачу описати, що перевірено, що видно на знімках і чого не перевірено (наприклад, мобільну ширину, повільну мережу, офлайн).
5. Як перевірити самому: `npm install`, `npm run dev`, відкрити http://localhost:5173; для помилки в DevTools → Network увімкнути «Offline» і перезавантажити сторінку.

##### Після реалізації

Користувач переглядає diff. Потім за його промптом допишу в NOTES.md, як ішла робота, і зроблю коміт `feat: pokemon cards catalog` із пушем.

### Code review

`/code-review` перевірив незакомічені зміни фічі 1 без згенерованих файлів `src/components/ui/` і `package-lock.json`. Він знайшов 6 проблем, а правил CLAUDE.md, які стосувалися б проєкту, не було. Рішення користувача щодо всіх знахідок — «Виправ усе», тож виправлено всі 6.

| # | Знахідка | Серйозність | Рішення |
|---|---|---|---|
| 1 | `src/hooks/usePokemonList.ts`: захист `loadMore` читав застарілий `loadingMore` із замикання, тож два виклики до перерендеру завантажували той самий offset і дублювали картки #021–#040 | important | Виправити. Перевірка тепер іде через `moreController` (ref), який скидається після завершення, при retry і при unmount |
| 2 | `src/lib/pokeapi.ts`: коли падав один запит деталей, решта 19 запитів сторінки не скасовувались | nit | Виправити. Додано внутрішній AbortController, пов'язаний із зовнішнім signal, і `abort()` при першій помилці |
| 3 | `src/lib/pokeapi.ts`: порожня `VITE_POKEAPI_URL=` не замінювалась адресою за замовчуванням, бо `??` пропускає порожній рядок | nit | Виправити. Тепер `?.trim() \|\|` |
| 4 | `src/App.tsx`: в Alert показувався сирий англійський текст помилки (`Failed to fetch`, технічний рядок з URL) | nit | Виправити. `getJson` кидає українські повідомлення, технічні деталі в `cause` |
| 5 | `README.md`: команда з `VITE_POKEAPI_URL=...` не працює в PowerShell | nit | Виправити. Додано варіант для PowerShell поруч із bash |
| 6 | `.gitignore`: не виключав `.claude/settings.local.json` | nit (security) | Виправити. Рядок додано в `.gitignore` |

### After review

- Запитав, чи підтягнутий репозиторій на машину, щоб переглянути diff. Пояснення: агент працював у локальному git-репозиторії з `origin` на GitHub, а diff був відкритий у панелі Changes застосунку.
- Попросив посилання на папку, щоб відкрити її у VS Code. Агент відкрив папку проєкту командою `code .`.
- Попросив прибрати опис «Каталог покемонів на даних з PokeAPI.» під назвою. Прибрано з `src/App.tsx`.
- Після `/code-review` попросив виправити всі знахідки: «Виправ усе».

### Browser check

До рев'ю:
- Відкрив http://localhost:5173: 20 карток, від «#001 Bulbasaur, Grass, Poison» до «#020 Raticate, Normal», усі 20 зображень завантажились.
- Переглянув консоль: помилок немає, лише повідомлення `[vite] connecting/connected` і підказка про React DevTools.
- Сповільнив `fetch` на 3 с через JS і клікнув «Показати ще»: з'явились 20 skeleton-карток і неактивна кнопка «Завантаження…», а потім стало 40 карток з останньою «#040 Wigglytuff, Normal, Fairy».
- Запустив dev-сервер із `VITE_POKEAPI_URL=https://pokeapi.co/api/v2-broken` і відкрив http://localhost:5174: червоний Alert «Не вдалося завантажити покемонів», текст «PokeAPI 404 (https://pokeapi.co/api/v2-broken/pokemon?offset=0&limit=20)» і кнопка «Спробувати ще». У консолі одна помилка: `Failed to load resource: the server responded with a status of 404 ()`.
- На тому самому сервері сповільнив `fetch` і клікнув «Спробувати ще»: сітка з 20 skeleton-карток і прихований від очей текст «Завантаження покемонів…», потім знову Alert.

Після виправлень за рев'ю (на dev-сервері http://localhost:5173, який уже був запущений):
- Двічі клікнув «Показати ще» в одному тіку через JS: 40 карток, усі 40 різні, остання «#040».
- Перезавантажив сторінку, підмінив `fetch` (500 для `spearow`, решта запитів із затримкою 2 с) і клікнув «Показати ще»: Alert «Не вдалося завантажити наступних покемонів — PokeAPI відповів помилкою 500.», 19 інших запитів скасовано, 20 карток лишились.
- Підмінив `fetch` на `TypeError('Failed to fetch')`, щоб імітувати офлайн, і клікнув «Спробувати ще»: Alert «Немає з'єднання з PokeAPI. Перевір інтернет і спробуй ще раз.».
- Повернув справжній `fetch` і клікнув «Спробувати ще»: Alert зник, 40 різних карток до «#040» і кнопка «Показати ще».
- Переглянув помилки в консолі: немає.
