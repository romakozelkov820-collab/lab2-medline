# Лабораторная работа 3 — Медлиния

Вариант 7. Django 5.2 + PostgreSQL 16, HTML/CSS/JavaScript на основе лабораторной 2.

## Запуск

В Windows выполните `powershell -ExecutionPolicy Bypass -File start.ps1`. Скрипт создаёт отдельную локальную БД (порт 55433), устанавливает Python-зависимости в проект, создаёт таблицы, девять услуг и администратора. Пароли хранятся в локальном каталоге .lab-data, который исключён из Git. В консоли выводятся адрес http://127.0.0.1:8003 и данные учебного администратора. Для остановки Django нажмите Ctrl+C.

Требуются Python 3.12–3.14 и PostgreSQL. Скрипт также поддерживает установленный на учебном ПК PostgreSQL из КОМПАС и Python из Codex. Если они установлены в других каталогах, задайте PG_BIN и PYTHON_EXE.

Запуск вручную для своей PostgreSQL: создайте БД medline и пользователя medline, задайте PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD. Установите requirements.txt, выполните команды `python manage.py check_db`, `python manage.py migrate`, `python manage.py seed`, `python manage.py createsuperuser`, `python manage.py runserver 127.0.0.1:8003`. Для учебной проверки без PostgreSQL допустим SQLite при MEDLINE_SQLITE=1 (основной вариант проверен на PostgreSQL).

## Проверка

- Регистрация, вход, выход, редактирование профиля, смена пароля BCryptSHA256.
- Поиск по имени и описанию услуги в БД, журнал действий и история поиска/просмотра в серверной сессии.
- Отзывы и обращения, оценка 1–5, список в кабинете.
- Корзина услуг в localStorage и таблице cart_items, проверка доступности и блокировки строк при оформлении записи, история заказов в базе.
- Админ-панель /admin/ — управление пользователями, услугами, категориями, сортировка, модерация обращений.
- Три слайда на главной, политика конфиденциальности в отдельном окне и скачивание.

Схема создаётся миграцией clinic/migrations/0001_initial.py. Django хранит сессии в таблице django_session. В поле products.available хранится число свободных мест. В рамках примера используется локальная запись на услугу без оплаты.

Источник оформления и изображений: [макет Positivus](https://www.figma.com/community/file/1230604708032389430/positivus-landing-page-design) и его опубликованные экспорты [Poufles](https://github.com/Poufles/vue-olga-positivus), [Zakaria](https://github.com/zakariamouhid/positivus-from-figma).
