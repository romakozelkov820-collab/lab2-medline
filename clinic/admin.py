from django.contrib import admin
from .models import User, Category, Manufacturer, Product, ProductProperty, ProductImage, Feedback, UserAction, Order, OrderItem

@admin.register(User)
class UsersAdmin(admin.ModelAdmin):
    list_display = ("email", "name", "role", "is_active", "created_at", "last_login")
    list_filter = ("role", "is_active")
    search_fields = ("name", "email")
    fields = ("email", "name", "role", "is_active", "created_at", "last_login")
    readonly_fields = ("created_at", "last_login")
    def has_add_permission(self, request):
        return False

@admin.register(Product)
class ProductsAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "available")
    list_filter = ("category", "manufacturer")
    search_fields = ("name", "description")
    ordering = ("name",)

@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "rating", "status", "created_at")
    list_filter = ("status", "rating")
    list_editable = ("status",)
    search_fields = ("subject", "message", "user__email")

@admin.register(UserAction)
class ActionsAdmin(admin.ModelAdmin):
    list_display = ("user", "action", "page", "created_at")
    readonly_fields = ("user", "action", "page", "created_at")
    def has_add_permission(self, request):
        return False

admin.site.register([Category, Manufacturer, ProductProperty, ProductImage, Order, OrderItem])
admin.site.site_header = "Медлиния — администрирование"
