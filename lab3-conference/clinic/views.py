import json
from functools import wraps
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, OperationalError, transaction
from django.db.models import Q
from django.http import JsonResponse
from django.utils import timezone
from .models import User, Product, Feedback, UserAction, CartItem, Order, OrderItem

def fail(message, status=400):
    return JsonResponse({"error": message}, status=status)

def endpoint(methods, protected=False):
    def decorate(view):
        @wraps(view)
        def wrapper(request):
            if request.method not in methods:
                return fail("Недопустимый метод.", 405)
            if protected and not request.user.is_authenticated:
                return fail("Сначала войдите в аккаунт.", 401)
            try:
                request.data = json.loads(request.body or b"{}") if request.method != "GET" else {}
                if not isinstance(request.data, dict):
                    raise ValueError()
                return view(request)
            except (ValueError, TypeError, ValidationError):
                return fail("Проверьте введённые данные.")
            except IntegrityError:
                return fail("Такие данные уже существуют или операция недоступна.", 409)
            except OperationalError:
                return fail("База данных недоступна. Повторите попытку позже.", 503)
        return wrapper
    return decorate

def email_value(data):
    email = str(data.get("email", "")).strip().lower()
    validate_email(email)
    return email

def action(user, name, page):
    UserAction.objects.create(user=user, action=name, page=page)

def person(user):
    return {"id":user.id, "name":user.name, "email":user.email, "role":user.role}

def product_data(product):
    return {"id":product.id,"alias":product.alias,"name":product.name,"description":product.description,
            "price":str(product.price),"available":product.available,"image":product.image,"category":product.category.name}

def valid_password(password):
    return isinstance(password, str) and 8 <= len(password) <= 128

@endpoint({"POST"})
def register(request):
    data = request.data
    name = str(data.get("username", data.get("name", ""))).strip()
    email = email_value(data)
    password = data.get("password")
    if len(name) < 3 or len(name) > 80 or not valid_password(password):
        return fail("Имя — 3–80 символов, пароль — 8–128 символов.")
    if password != data.get("password_confirm"):
        return fail("Пароли должны совпадать.")
    if data.get("terms") is not True:
        return fail("Необходимо согласие с условиями.")
    User.objects.create_user(email=email, name=name, password=password)
    return JsonResponse({"message":"Аккаунт создан. Войдите в систему."}, status=201)

@endpoint({"POST"})
def sign_in(request):
    user = authenticate(request, username=email_value(request.data), password=request.data.get("password"))
    if user is None:
        return fail("Неверный email или пароль.", 401)
    login(request,user)
    request.session.set_expiry(1209600 if request.data.get("remember") is True else 0)
    action(user,"Вход","profile")
    return JsonResponse(person(user))

@endpoint({"POST"}, protected=True)
def sign_out(request):
    action(request.user,"Выход","profile")
    logout(request)
    return JsonResponse({"message":"Вы вышли из аккаунта."})

@endpoint({"GET","PUT"}, protected=True)
def profile(request):
    user = request.user
    if request.method == "PUT":
        name = str(request.data.get("name","")).strip()
        if not 3 <= len(name) <= 80:
            return fail("Введите имя от 3 до 80 символов.")
        user.name, user.email = name, email_value(request.data)
        user.save(update_fields=["name","email"])
        action(user,"Изменение профиля","profile")
    return JsonResponse(person(user))

@endpoint({"POST"}, protected=True)
def password_change(request):
    data = request.data
    if not request.user.check_password(data.get("old_password","")):
        return fail("Неверный старый пароль.")
    password = data.get("password")
    if not valid_password(password) or password != data.get("password_confirm"):
        return fail("Новый пароль — от 8 символов, поля должны совпадать.")
    request.user.set_password(password)
    request.user.save(update_fields=["password"])
    update_session_auth_hash(request,request.user)
    action(request.user,"Смена пароля","profile")
    return JsonResponse({"message":"Пароль обновлён."})

@endpoint({"GET","POST"}, protected=True)
def feedback(request):
    user = request.user
    if request.method == "POST":
        data = request.data
        subject = str(data.get("subject","")).strip()
        message = str(data.get("message","")).strip()
        rating = data.get("rating") or None
        if not subject or len(subject)>160 or not 10<=len(message)<=1000:
            return fail("Тема обязательна, сообщение — 10–1000 символов.")
        if data.get("privacy") is not True:
            return fail("Необходимо согласие на обработку данных.")
        if rating is not None:
            rating = int(rating)
            if not 1<=rating<=5:
                return fail("Оценка должна быть от 1 до 5.")
        Feedback.objects.create(user=user,subject=subject,message=message,rating=rating)
        action(user,"Отправка обращения","feedback")
        return JsonResponse({"message":"Обращение сохранено."}, status=201)
    rows = Feedback.objects.filter(user=user).order_by("-created_at")
    return JsonResponse({"items":list(rows.values("subject","message","rating","status","created_at"))})

@endpoint({"GET"})
def search(request):
    query = request.GET.get("q","").strip()
    if len(query)>100:
        return fail("Запрос слишком длинный.")
    if query:
        history = request.session.get("search_history",[])
        request.session["search_history"] = ([query]+[x for x in history if x!=query])[:5]
    products = Product.objects.select_related("category").filter(Q(name__icontains=query)|Q(description__icontains=query)).order_by("category_id","id")
    return JsonResponse({"items":[product_data(p) for p in products]})

@endpoint({"POST"})
def viewed(request):
    alias = str(request.data.get("alias",""))
    if not Product.objects.filter(alias=alias).exists():
        return fail("Сессия не найдена.",404)
    history = request.session.get("last_viewed",[])
    request.session["last_viewed"] = ([alias]+[x for x in history if x!=alias])[:5]
    return JsonResponse({"message":"Просмотр сохранён."})

@endpoint({"GET"}, protected=True)
def actions(request):
    return JsonResponse({"items":list(UserAction.objects.filter(user=request.user).order_by("-created_at")[:30].values("action","page","created_at")),
                         "search_history":request.session.get("search_history",[]),"last_viewed":request.session.get("last_viewed",[])})

def cart_rows(user):
    return [{"alias":x.product.alias,"name":x.product.name,"price":str(x.product.price),"available":x.product.available,"quantity":x.quantity}
            for x in CartItem.objects.filter(user=user).select_related("product").order_by("id")]

@endpoint({"GET","PUT"}, protected=True)
def cart(request):
    if request.method == "PUT":
        items = request.data.get("items")
        if not isinstance(items,list) or len(items)>100:
            return fail("Некорректная корзина.")
        quantities = {}
        for item in items:
            if not isinstance(item,dict) or not isinstance(item.get("alias"),str) or type(item.get("quantity")) is not int:
                return fail("Некорректная позиция.")
            alias, qty = item["alias"], item["quantity"]
            if qty<1 or qty>100:
                return fail("Количество от 1 до 100.")
            quantities[alias] = quantities.get(alias,0)+qty
        with transaction.atomic():
            User.objects.select_for_update().get(pk=request.user.pk)
            products = {p.alias:p for p in Product.objects.filter(alias__in=quantities)}
            if any(alias not in products or qty>products[alias].available for alias,qty in quantities.items()):
                return fail("Недостаточно свободных мест или сессийа удалена.",409)
            CartItem.objects.filter(user=request.user).delete()
            CartItem.objects.bulk_create([CartItem(user=request.user,product=products[a],quantity=q) for a,q in quantities.items()])
        request.session["cart"] = quantities
    return JsonResponse({"items":cart_rows(request.user)})

@endpoint({"POST"}, protected=True)
def checkout(request):
    with transaction.atomic():
        User.objects.select_for_update().get(pk=request.user.pk)
        items = list(CartItem.objects.filter(user=request.user).order_by("product_id"))
        if not items:
            return fail("Корзина пуста.")
        products = {p.id:p for p in Product.objects.select_for_update().filter(id__in=[i.product_id for i in items]).order_by("id")}
        if any(i.quantity>products[i.product_id].available for i in items):
            return fail("Количество свободных мест изменилось.",409)
        order = Order.objects.create(user=request.user)
        for item in items:
            product = products[item.product_id]
            OrderItem.objects.create(order=order,product=product,quantity=item.quantity,name=product.name,price=product.price)
            product.available -= item.quantity
            product.save(update_fields=["available"])
        CartItem.objects.filter(user=request.user).delete()
        action(request.user,"Оформление заказа","cart")
    request.session["cart"] = {}
    return JsonResponse({"message":f"Регистрация № {order.id} оформлена.", "id":order.id},status=201)

@endpoint({"GET"},protected=True)
def orders(request):
    return JsonResponse({"items":[{"id":o.id,"created_at":o.created_at,"positions":list(o.items.values("name","quantity","price"))}
         for o in Order.objects.filter(user=request.user).prefetch_related("items").order_by("-created_at")]})
