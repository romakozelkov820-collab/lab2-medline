from django.core.management.base import BaseCommand
from clinic.models import Category, Manufacturer, Product, ProductProperty, ProductImage
from django.db import transaction

ROWS = [('ai', 'ai-intro', 'Генеративный ИИ', 1800, 'Практика LLM и промпт-инжиниринга', '45 мин', 1), ('ai', 'ml', 'Машинное обучение', 2100, 'Модели, метрики и жизненный цикл', '60 мин', 1), ('ai', 'agents', 'AI-агенты', 2400, 'Инструменты и автономные рабочие процессы', '60 мин', 1), ('web', 'frontend', 'Современный фронтенд', 1500, 'Компоненты, доступность и производительность', '45 мин', 1), ('web', 'backend', 'API и бэкенд', 1900, 'Проектирование надёжных сервисов', '60 мин', 1), ('web', 'cloud', 'Облачная инфраструктура', 2200, 'Контейнеры и непрерывная доставка', '60 мин', 1), ('security', 'web-security', 'Безопасность веб-приложений', 1700, 'OWASP и практические сценарии', '45 мин', 1), ('security', 'privacy', 'Приватность данных', 1600, 'Защита персональной информации', '45 мин', 1), ('security', 'devsecops', 'DevSecOps', 2300, 'Автоматизация проверки безопасности', '60 мин', 1)]

class Command(BaseCommand):
    help = "Создать начальный каталог из девяти сессий"

    @transaction.atomic
    def handle(self, *args, **options):
        categories = {}
        for alias, name in [("ai","Искусственный интеллект"),("web","Веб-разработка"),("security","Кибербезопасность")]:
            categories[alias], _ = Category.objects.get_or_create(alias=alias, defaults={"name":name})
        clinic, _ = Manufacturer.objects.get_or_create(name="TECH / NEXT")
        for category, alias, name, price, description, duration, image_number in ROWS:
            image = f"assets/session.png"
            product, _ = Product.objects.get_or_create(alias=alias, defaults={
                "name":name, "category":categories[category], "manufacturer":clinic, "price":price,
                "description":description, "short_description":description, "image":image,
                "available":10, "meta_title":name, "meta_description":description, "meta_keywords":categories[category].name,
            })
            ProductProperty.objects.get_or_create(product=product, property_name="Длительность", defaults={"property_value":duration})
            ProductImage.objects.get_or_create(product=product, image=image, defaults={"title":name})
        self.stdout.write(self.style.SUCCESS("Каталог готов: 9 сессий."))
