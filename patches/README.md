# Перенос pivot drilldown

Файл: `pivot-drilldown.patch` (29 файлов). База целевого DataLens UI:
`11fd5ebe9fbd513f8fc4a2bfd3367a1a8d7a96a3`.

SHA-256:
`8d6512ae91e3e9444c594a8a64ef6d4f27d9db30ca9fd81c5f8fa63831d09aa0`.

Изменения взяты из диапазона исходного форка `0779498d9..678f8cee4`.
Перенесены backend/legacy drilldown, раскрытие групп строк backend-pivot,
сохранение настроек иерархий, определение изменений, локализация и тесты.
В `helpers.ts` включено только исправление определения изменений иерархии.
Версия, зависимости, lockfile, Docker и прежние изменения форка не переносились.
Публичные HTTP API не меняются; `pivotGroup` — дополнительные метаданные ячейки.

Целевая ветка: `feature/pivot-drilldown`. Коммит переноса:
`e98d429bc83c0082e3456c73eb2ef7a4287ab11a`. Push не выполнялся.

## Применение

В чистом целевом репозитории на указанной базе (путь к патчу замените своим):

```bash
git status --short
git rev-parse HEAD
shasum -a 256 /path/to/pivot-drilldown.patch
git switch -c feature/pivot-drilldown
git apply --check /path/to/pivot-drilldown.patch
git apply --index /path/to/pivot-drilldown.patch
git diff --cached --check
git diff --cached --stat
git commit -m "feat: add pivot drilldown and expandable row groups"
```

В уже подготовленной ветке повторно применять патч не нужно.
Патч создан через `git diff --cached --binary --full-index` относительно базы.
`git apply --check` и фактическое применение в чистом `git archive` базы прошли;
содержимое всех 29 файлов побайтово совпало с проверяемой целевой веткой.

## Автоматические проверки целевого проекта

Node 22.24.0, pnpm 10.17.1, установка `--frozen-lockfile` без изменения lockfile.
`PUPPETEER_SKIP_DOWNLOAD=true`: для браузерных проверок используется установленный Chrome.

- `pnpm run i18n:prepare`: успешно.
- Jest UI + Server: 14 наборов, 85 тестов успешно.
- TypeScript `tsc -p src/ui --noEmit` и `tsc -p src/server --noEmit`: успешно.
- ESLint изменённых TS/TSX-файлов: без ошибок, с предупреждениями.
- `pnpm run build`: exit 0; клиент и сервер собраны. Есть предупреждения
  Sass/Rspack и устаревшей базы Browserslist.

В этой установке pnpm тестам потребовался
`NODE_PATH="$PWD/node_modules/.pnpm/@testing-library+dom@8.11.3/node_modules"`.
Для ESLint в NODE_PATH добавлены каталоги `node_modules` установленных пакетов
`node_modules/.pnpm/*eslint*`. Это настройка запуска, зависимости не менялись.

```bash
pnpm --version # 10.17.1
PUPPETEER_SKIP_DOWNLOAD=true pnpm install --frozen-lockfile
pnpm run i18n:prepare
NODE_PATH="$PWD/node_modules/.pnpm/@testing-library+dom@8.11.3/node_modules" \
  node node_modules/jest/bin/jest.js --runInBand --silent \
  --selectProjects UI Server \
  --testPathPattern='(pivot|hierarchy|HierarchyEditor|Table-pagination).*test'
pnpm run typecheck:ui
pnpm run typecheck:server
pnpm run build
```

## Браузерная проверка

Целевой dev UI запущен на `http://localhost:8082`, служебные порты 8092/8093.
Backend: US 8030, BI API 8010, BI Data 8020. После замены backend эти порты
предоставляет временный контейнер `pivot-target-backend-proxy` в сети
`datalens_default`; публикация ограничена 127.0.0.1. Служебные настройки
dev UI взяты из работающего контейнера `datalens-ui`, в патч не включены.
На момент начала проверки процесс на 8081 отсутствовал; он не останавливался.

Браузерные сценарии пока не завершены. После замены backend чарт открывается,
но запрос `/gateway/root/bi/getDatasetByVersion` возвращает
`401 User access token header is missing`. Ошибка воспроизводится и на
штатном UI нового стека :8080. У UI `AUTH_ENABLED=false`, у control-api и
data-api `AUTH__TYPE=NATIVE`; настройки окружения не согласованы.
Требуется исправление конфигурации backend. Пользовательский demo не изменялся.

Для удаления временного прокси после проверки:
`docker stop pivot-target-backend-proxy` (создан с `--rm`).

## Настройка и ограничения

Патч не создаёт иерархии и не изменяет сохранённые чарты.
`README-PIVOT.md` описывает пример demo-конфигурации, а не миграцию данных.
Поддерживается одна активная иерархия. Стрелки доступны только для строк
backend-pivot с новым рендерером и при наличии серверного подытога группы
в текущем ответе; при пагинации подытог может оказаться на другой странице.
Legacy-pivot поддерживает drilldown, но не новые стрелки раскрытия.
