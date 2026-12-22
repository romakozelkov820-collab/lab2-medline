from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Нужен email")
        user = self.model(email=self.normalize_email(email).lower(), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.update(role="admin", is_superuser=True)
        return self.create_user(email, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=80)
    password = models.CharField(max_length=128, db_column="password_hash")
    role = models.CharField(max_length=10, choices=[("user", "Пользователь"), ("admin", "Администратор")], default="user")
    created_at = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    objects = UserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    @property
    def is_staff(self):
        return self.role == "admin"

    def __str__(self):
        return self.email

    class Meta:
        db_table = "users"

class Category(models.Model):
    name = models.CharField(max_length=100)
    alias = models.SlugField(unique=True)
    def __str__(self):
        return self.name
    class Meta:
        db_table = "categories"

class Manufacturer(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self):
        return self.name
    class Meta:
        db_table = "manufacturers"

class Product(models.Model):
    category = models.ForeignKey(Category, on_delete=models.PROTECT)
    manufacturer = models.ForeignKey(Manufacturer, on_delete=models.PROTECT)
    name = models.CharField(max_length=160)
    alias = models.SlugField(unique=True)
    short_description = models.CharField(max_length=250)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.CharField(max_length=250, blank=True)
    available = models.PositiveIntegerField(default=10)
    meta_keywords = models.CharField(max_length=250, blank=True)
    meta_description = models.CharField(max_length=250, blank=True)
    meta_title = models.CharField(max_length=160, blank=True)
    def __str__(self):
        return self.name
    class Meta:
        db_table = "products"
        constraints = [models.CheckConstraint(condition=models.Q(price__gte=0), name="product_price_nonnegative")]

class ProductProperty(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    property_name = models.CharField(max_length=100)
    property_value = models.CharField(max_length=250)
    property_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    class Meta:
        db_table = "product_properties"

class ProductImage(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    image = models.CharField(max_length=250)
    title = models.CharField(max_length=160)
    class Meta:
        db_table = "product_images"

class Feedback(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    subject = models.CharField(max_length=160)
    message = models.TextField()
    rating = models.PositiveSmallIntegerField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=[("new","Новое"),("in_progress","В работе"),("resolved","Обработано")], default="new")
    created_at = models.DateTimeField(default=timezone.now)
    class Meta:
        db_table = "feedback"
        constraints = [models.CheckConstraint(condition=models.Q(rating__isnull=True) | models.Q(rating__gte=1, rating__lte=5), name="feedback_rating_range")]

class UserAction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    action = models.CharField(max_length=100)
    page = models.CharField(max_length=160)
    created_at = models.DateTimeField(default=timezone.now)
    class Meta:
        db_table = "user_actions"

class CartItem(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    class Meta:
        db_table = "cart_items"
        constraints = [models.UniqueConstraint(fields=["user","product"], name="unique_cart_product"),
                       models.CheckConstraint(condition=models.Q(quantity__gt=0), name="cart_positive_quantity")]

class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(default=timezone.now)
    class Meta:
        db_table = "orders"

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    name = models.CharField(max_length=160)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    class Meta:
        db_table = "order_items"
