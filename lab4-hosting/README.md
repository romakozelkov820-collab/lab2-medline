# Лабораторная работа 4 — хостинг и тестирование
Вариант 15, TECH / NEXT. Публичный сайт: https://tech-next-variant15.halloween12345678910.chatgpt.site/
Сайт развёрнут через ChatGPT Sites (Cloudflare); исходные файлы в соседнем каталоге lab2-conference.
- node --test --experimental-test-coverage lab4-hosting/forms.test.cjs — тесты клиентских функций из корня проекта.
- python lab4-hosting/load-test.py — проверка доступности и нагрузочный тест двух серий по 100 запросов.
- browser-check.cjs — проверка браузера Chromium через Playwright. Укажите доступный исполняемый файл браузера переменной LAB_BROWSER.
- lighthouse.json — отчёт Lighthouse; browser-results.json и load-results.json — журнал тестов.
