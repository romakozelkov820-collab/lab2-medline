from django.core.management.base import BaseCommand
from clinic.models import Category, Manufacturer, Product, ProductProperty, ProductImage
from django.db import transaction

ROWS = [
    ("consultations","consult-therapist","Приём терапевта",2400,"Первичная консультация и план обследований","30 мин",1),
    ("consultations","consult-cardiologist","Приём кардиолога",3200,"Оценка здоровья сердца и сосудов","40 мин",2),
    ("consultations","consult-neurologist","Приём невролога",3000,"Консультация при головных болях и жалобах","40 мин",1),
    ("diagnostics","ecg","ЭКГ с расшифровкой",1400,"Регистрация электрической активности сердца","20 мин",3),
    ("diagnostics","us-abdomen","УЗИ брюшной полости",2900,"Ультразвуковое исследование органов","30 мин",4),
    ("diagnostics","us-thyroid","УЗИ щитовидной железы",2100,"Ультразвуковое исследование щитовидной железы","25 мин",4),
    ("laboratory","cbc","Общий анализ крови",950,"Исследование клеточного состава крови","1 рабочий день",5),
    ("laboratory","ferritin","Ферритин",1100,"Определение уровня запасов железа","1 рабочий день",6),
    ("laboratory","glucose","Глюкоза крови",450,"Определение концентрации глюкозы","1 рабочий день",5),
]

class Command(BaseCommand):
    help = "Создать начальный каталог из девяти услуг"

    @transaction.atomic
    def handle(self, *args, **options):
        categories = {}
        for alias, name in [("consultations","Консультации"),("diagnostics","Диагностика"),("laboratory","Анализы")]:
            categories[alias], _ = Category.objects.get_or_create(alias=alias, defaults={"name":name})
        clinic, _ = Manufacturer.objects.get_or_create(name="Медлиния")
        for category, alias, name, price, description, duration, image_number in ROWS:
            image = f"assets/positivus-service-{image_number}.png"
            product, _ = Product.objects.get_or_create(alias=alias, defaults={
                "name":name, "category":categories[category], "manufacturer":clinic, "price":price,
                "description":description, "short_description":description, "image":image,
                "available":10, "meta_title":name, "meta_description":description, "meta_keywords":categories[category].name,
            })
            ProductProperty.objects.get_or_create(product=product, property_name="Длительность", defaults={"property_value":duration})
            ProductImage.objects.get_or_create(product=product, image=image, defaults={"title":name})
        self.stdout.write(self.style.SUCCESS("Каталог готов: 9 услуг."))
