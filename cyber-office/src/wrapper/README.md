# OpenCode Wrapper

Wrapper-процесс для интеграции OpenCode с Cyber Office. Запускает OpenCode как дочерний процесс и парсит его вывод для визуализации действий агента.

## Быстрый старт

### 1. Запустите Cyber Office
```bash
npm run dev
```

### 2. Запустите WebSocket сервер
```bash
npm run dev:ws
```

### 3. Запустите OpenCode через wrapper
```bash
npm run wrapper
```

## Команды

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск Cyber Office UI |
| `npm run dev:ws` | Запуск WebSocket сервера |
| `npm run wrapper` | Запуск wrapper v1 (базовый) |
| `npm run wrapper:v2` | Запуск wrapper v2 (продвинутый) |

## Опции

```bash
npm run wrapper -- --port 9000 -v

Options:
  --port <n>     WebSocket порт (по умолчанию: 8080)
  --verbose, -v  Показывать весь вывод OpenCode
  --help, -h     Показать справку
```

## Как это работает

```
┌─────────────────────────────────────────────────────────┐
│                    OpenCode Wrapper                      │
│                                                         │
│  ┌──────────────┐    Парсинг    ┌──────────────────┐  │
│  │   OpenCode   │ ────────────► │  Action Detector │  │
│  │   (child)    │   stdout/     │                  │  │
│  └──────────────┘   stderr      └────────┬─────────┘  │
│                                           │             │
│                                           ▼             │
│                                   ┌───────────────┐    │
│                                   │ Status Mapper │    │
│                                   └───────┬───────┘    │
│                                           │             │
└───────────────────────────────────────────┼─────────────┘
                                            │
                                            ▼
                              ┌─────────────────────────┐
                              │  Cyber Office Bridge    │
                              │    (WebSocket :8080)    │
                              └────────────┬────────────┘
                                           │
                                           ▼
                              ┌─────────────────────────┐
                              │    Cyber Office UI      │
                              │   (http://localhost)    │
                              └─────────────────────────┘
```

## Определяемые инструменты

Wrapper распознаёт следующие инструменты OpenCode:

| Инструмент | Статус | Описание |
|------------|--------|----------|
| Read | 📖 reading | Чтение файлов |
| Write | ⌨️ typing | Запись файлов |
| Edit | ⌨️ typing | Редактирование |
| Bash | ⚡ running | Выполнение команд |
| Grep | 📖 reading | Поиск в файлах |
| Glob | 📖 reading | Поиск файлов |
| WebSearch | 📖 reading | Веб-поиск |
| WebFetch | 📖 reading | Загрузка веб-страниц |

## Пример вывода

```
╔══════════════════════════════════════════════════════════╗
║           OpenCode Wrapper - Cyber Office Bridge          ║
╠══════════════════════════════════════════════════════════╣
║  Bridge: ws://localhost:8080                            ║
║  Agent: opencode-1234567890                             ║
╚══════════════════════════════════════════════════════════╝

[Wrapper] ✓ Connected to Cyber Office
[Wrapper] Launching: opencode
[Wrapper] 📖 reading: Exploring project structure...
[Wrapper] ⌨️ typing: Writing src/components/Agent.tsx
[Wrapper] ⚡ running: Running npm install
[Wrapper] ⌨️ typing: Editing App.tsx
[Wrapper] 💤 idle: Ready
```

## Структура файлов

```
src/wrapper/
├── opencode-wrapper.ts       # Базовая версия
├── opencode-wrapper-v2.ts    # Продвинутая версия
└── index.ts                  # Экспорты
```
