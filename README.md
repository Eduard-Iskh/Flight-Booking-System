# Система бронирования авиабилетов

Учебный микросервисный проект по дисциплине «Распределённые системы
обработки информации».

## Возможности

- просмотр и фильтрация рейсов;
- регистрация и авторизация пользователей;
- покупка и возврат билетов;
- оплата с бонусного счёта и начисление бонусов;
- просмотр профиля, билетов и истории бонусных операций;
- сбор статистики запросов через Kafka;
- административный просмотр статистики запросов.

## Архитектура

Основная реализация находится в каталоге `code2`:

- `auth_service` — пользователи, роли и JWT-токены;
- `flight_service` — аэропорты и рейсы;
- `ticket_service` — билеты;
- `bonus_service` — бонусные счета и история операций;
- `gateway_service` — единая точка входа и координация сервисов;
- `statistics_service` — публикация и чтение статистики;
- `consumer_service` — сохранение событий Kafka в PostgreSQL;
- `frontend` — клиентское React-приложение.

Backend разделён на слои `routers`, `services`, `cruds`/`repositories`,
`models`, `schemas` и `utils` в зависимости от ответственности сервиса.
Данные предметных сервисов хранятся в отдельных базах PostgreSQL.

## Требования

- Docker Desktop с работающим Docker Engine;
- Docker Compose v2.

Дополнительная локальная установка PostgreSQL, Kafka, Python или Node.js
не требуется.

## Запуск

Сначала запустите backend:

```bash
cd code2/backend
docker compose up --build -d
```

Затем запустите frontend:

```bash
cd ../frontend
docker compose up --build -d
```

После запуска доступны:

- приложение: <http://localhost:3000>;
- Gateway API и Swagger: <http://localhost:8080/docs>;
- Auth API и Swagger: <http://localhost:8888/docs>;
- Statistics API и Swagger: <http://localhost:8090/docs>.

Проверить состояние контейнеров:

```bash
docker compose -f code2/backend/docker-compose.yml ps
docker compose -f code2/frontend/docker-compose.yml ps
```

Остановить окружение:

```bash
docker compose -f code2/frontend/docker-compose.yml down
docker compose -f code2/backend/docker-compose.yml down
```

## Демонстрационные аккаунты

| Роль | Логин | Пароль |
| --- | --- | --- |
| Администратор | `admin` | `admin` |
| Пользователь | `user2` | `user2` |
| Пользователь | `user3` | `user3` |

Эти учётные записи предназначены только для локальной демонстрации.
Для развёртывания вне учебного окружения пароли и параметры баз данных
необходимо вынести в переменные окружения и заменить.

## Документация

Текст работы находится в `tex/tex`. Сборка основного документа:

```bash
cd tex/tex
tectonic main.tex
```

Актуальная собранная версия сохраняется в
`tex/tex/Проект система бронирования билетов.pdf`.
