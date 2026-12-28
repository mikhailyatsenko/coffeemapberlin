# 02: Features и «Show all details» на странице места

**What to build:** на странице места посетитель сначала видит Features с теми же названиями, что в Filters. Полный список Google (оплата, парковка, Takeaway) открывается кнопкой «Show all details».

**Blocked by:** бэкенд 04 (`../coffemap-server/.scratch/feature-catalog/issues/04-deploy-and-verify-production.md`), должен быть `resolved`. От тикета 01 не зависит.

**Status:** ready-for-agent

**Spec:** `.scratch/feature-catalog/spec.md` (часть «Фронтенд»), рядом `decisions.md`. Прочитай их первыми: решения приняты, не пересматривай. Термины Feature и Amenity: `CONTEXT.md`.

`npm run codegen` читает схему с локального бэкенда на порту 3000: он должен быть запущен из актуального main `../coffemap-server`. Код бэкенда не меняй.

**Важно:** пуш в main запускает деплой. Не пушь без согласия пользователя. Репозиторий публичный.

- [ ] Есть Features: они показаны первыми, под ними «Show all details»
- [ ] Кнопка раскрывает полный список под Features и меняется на «Show fewer details»; состояние видно через `aria-expanded`, высота нажатия не меньше 44px
- [ ] Features нет или пришёл null, но Amenities есть: полный список виден сразу, без кнопки
- [ ] Нет ни Features, ни Amenities: блока нет
- [ ] Полный список показывает те же названия Google и в том же порядке, что сейчас; пилюли деталей серые, Features сохраняют нынешний цвет
- [ ] При переходе к другому месту список снова свёрнут
- [ ] Блок вынесен в отдельный подкомпонент виджета, который получает только Features и названия Amenities; извлечение названий из `additionalInfo` вынесено в чистую функцию
- [ ] Все состояния проверены в тестах DetailedPlace
- [ ] Проверено в браузере, 1440×900 и 390×844, обе темы, в том числе место без Features
- [ ] `npm run lint:ts`, `npm test` и `npm run build` проходят
