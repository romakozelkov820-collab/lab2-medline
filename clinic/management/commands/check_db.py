from django.core.management.base import BaseCommand, CommandError
from django.db import connection, OperationalError

class Command(BaseCommand):
    help = "Проверка соединения с базой данных"

    def handle(self, *args, **options):
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except OperationalError as error:
            raise CommandError("Не удалось подключиться к базе данных. Проверьте конфигурацию.") from error
        self.stdout.write(self.style.SUCCESS("Соединение с базой данных установлено."))
