from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.views.static import serve
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.contrib.auth.decorators import login_required
from django.http import HttpResponseRedirect
from clinic import views

@ensure_csrf_cookie
def page(request, name="index.html"):
    if name=="profile.html" and not request.user.is_authenticated:
        return HttpResponseRedirect("/index.html?login=1")
    return render(request,name)

urlpatterns = [path("",page),path("admin/",admin.site.urls)]
for name in ("index.html","program.html","speakers.html","registration.html","profile.html","privacy.html","cart.html"):
    urlpatterns.append(path(name,page,{"name":name}))
for asset in ("app.js","styles.css","home.css","lab3.css","conference.css"):
    urlpatterns.append(path(asset,serve,{"path":asset,"document_root":settings.BASE_DIR/"frontend"}))
urlpatterns += [path("favicon.ico",serve,{"path":"favicon.ico","document_root":settings.BASE_DIR/"frontend"/"assets"})]; urlpatterns += [path("assets/<path:path>",serve,{"document_root":settings.BASE_DIR/"frontend"/"assets"})]
for name, view in {
    "register":views.register, "login":views.sign_in, "logout":views.sign_out, "profile":views.profile,
    "password":views.password_change, "feedback":views.feedback, "search":views.search, "viewed":views.viewed,
    "actions":views.actions,"cart":views.cart,"checkout":views.checkout,"orders":views.orders,
}.items():
    urlpatterns.append(path("api/"+name,view))
