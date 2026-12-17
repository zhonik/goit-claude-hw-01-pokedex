# Pokédex — каталог покемонів

Домашнє завдання 1 курсу «Агентна розробка з Claude Code» (GoIT).

Сторінка-каталог на даних з [PokeAPI](https://pokeapi.co/):

- [x] Картки покемонів (зображення, номер, ім'я, типи; «Показати ще»)
- [ ] Пошук за ім'ям
- [ ] Світла і темна тема
- [ ] Деталі картки

Журнал роботи з агентом — у [NOTES.md](NOTES.md).

## Стек

Vite + React + TypeScript + Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/).

## Запуск

```bash
npm install
npm run dev
```

Відкрити http://localhost:5173.

### Як перевірити стани

- **Завантаження** — skeleton-картки видно одразу після відкриття сторінки (у DevTools → Network можна ввімкнути «Slow 4G», щоб роздивитися).
- **Помилка** — у DevTools → Network увімкнути «Offline» і перезавантажити сторінку, або запустити з неіснуючою адресою API:

  ```powershell
  # PowerShell (Windows)
  $env:VITE_POKEAPI_URL='https://pokeapi.co/api/v2-broken'; npm run dev; Remove-Item Env:VITE_POKEAPI_URL
  ```

  ```bash
  # bash / zsh
  VITE_POKEAPI_URL=https://pokeapi.co/api/v2-broken npm run dev
  ```

  З'явиться повідомлення про помилку з кнопкою «Спробувати ще».
