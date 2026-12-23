import os
from django.core.management.base import BaseCommand, CommandError
from clinic.models import User

class Command(BaseCommand):
    help = "Создание локального администратора из переменных окружения"

    def handle(self, *args, **options):
        password = os.getenv("MEDLINE_ADMIN_PASSWORD")
        if not password or len(password)<8:
            raise CommandError("Задайте MEDLINE_ADMIN_PASSWORD (не менее 8 символов).")
        if not User.objects.filter(email="admin@example.test").exists():
            User.objects.create_superuser("admin@example.test", password, name="Администратор")
        self.stdout.write(self.style.SUCCESS("Локальная учётная запись администратора готова."))
