"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const header = $("[data-header]");
const menuButton = $("[data-menu]");
const menu = $("#main-nav");
const account = $("#account");
const accountButton = $("[data-account-open]");
const accountStatus = $("[data-account-status]");
const registerForm = $('[data-form="register"]');
const loginForm = $('[data-form="login"]');
const currency = new Intl.NumberFormat("ru-RU", {style:"currency",currency:"RUB"});
let user = null;
let catalog = [];
let cart = [];

function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

async function api(path, method = "GET", data) {
  const token = document.cookie.split("; ").find(x => x.startsWith("csrftoken="))?.split("=")[1];
  const response = await fetch("/api/" + path, {
    method, credentials:"same-origin",
    headers:{"Content-Type":"application/json","X-CSRFToken":token || ""},
    body:data === undefined ? undefined : JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Ошибка сервера.");
  return result;
}

function formData(form) {
  const data = Object.fromEntries(new FormData(form));
  form.querySelectorAll('input[type="checkbox"]').forEach(input => data[input.name] = input.checked);
  return data;
}

function setMenu(open) {
  menu.classList.toggle("nav_open",open);
  menuButton.setAttribute("aria-expanded",String(open));
  menuButton.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");
}
menuButton.addEventListener("click",()=>setMenu(menuButton.getAttribute("aria-expanded")==="false"));
document.addEventListener("keydown",event=>{if(event.key==="Escape")setMenu(false);});
document.addEventListener("click",event=>{if(!header.contains(event.target))setMenu(false);});

function showView(view) {
  account.querySelectorAll("[data-account-view]").forEach(panel=>panel.hidden=panel.dataset.accountView!==view);
  accountStatus.textContent="";
}
function openAccount() {
  setMenu(false);
  if (!account.open) account.showModal();
  showView("login");
}
accountButton.addEventListener("click",()=>user?location.assign("/profile.html"):openAccount());
$("[data-account-close]").addEventListener("click",()=>account.close());
account.querySelectorAll("[data-account-switch]").forEach(button=>button.addEventListener("click",()=>showView(button.dataset.accountSwitch)));
function confirmation(form) {
  const input = form.elements.password_confirm;
  input.setCustomValidity(input.value!==form.elements.password.value?"Пароли должны совпадать.":"");
}
registerForm.addEventListener("input",()=>confirmation(registerForm));
registerForm.addEventListener("submit",async event=>{
  event.preventDefault();
  confirmation(registerForm);
  if(!registerForm.reportValidity())return;
  try {
    await api("register","POST",formData(registerForm));
    const email=registerForm.elements.email.value;
    registerForm.reset();
    showView("login");
    loginForm.elements.email.value=email;
    accountStatus.textContent="Аккаунт создан. Войдите.";
  }catch(error){accountStatus.textContent=error.message;}
});
loginForm.addEventListener("submit",async event=>{
  event.preventDefault();
  try{
    user=await api("login","POST",formData(loginForm));
    const guest=readCart();
    const remote=(await api("cart")).items;
    cart=remote.length?remote:guest;
    if(!remote.length&&guest.length)await updateCart(guest);
    else saveCart(cart);
    location.assign("/profile.html");
  }catch(error){accountStatus.textContent=error.message;}
});

function readCart(){
  try{return JSON.parse(localStorage.getItem("tech-next-cart")||"[]");}catch{return [];}
}
function saveCart(items){localStorage.setItem("tech-next-cart",JSON.stringify(items));}
function updateBadge(){document.querySelectorAll("[data-cart-count]").forEach(x=>x.textContent=String(cart.reduce((s,i)=>s+i.quantity,0)));}
async function updateCart(items){
  if(user){
    cart=(await api("cart","PUT",{items:items.map(i=>({alias:i.alias,quantity:i.quantity}))})).items;
  }else cart=items;
  saveCart(cart);updateBadge();renderCart();
}
async function addToCart(product){
  const next=cart.map(x=>({...x}));
  const item=next.find(x=>x.alias===product.alias);
  if((item?.quantity||0)>=product.available)throw new Error("Свободных мест больше нет.");
  if(item)item.quantity+=1;
  else next.push({...product,quantity:1});
  await updateCart(next);
}
function serviceCard(product){
  const card=element("article",undefined,"service-card");
  card.id=product.alias;
  card.append(element("h3",product.name),element("p",currency.format(product.price),"service-card__price"));
  const details=element("details",undefined,"service-card__details");
  details.append(element("summary","Подробнее"),element("p",product.description),element("p","Свободных мест: "+product.available));
  details.addEventListener("toggle",()=>{if(details.open)api("viewed","POST",{alias:product.alias}).catch(()=>{});});
  const button=element("button","В корзину","button button_primary");
  button.type="button";button.disabled=product.available===0;
  const notice=element("p","","form__status");
  button.addEventListener("click",async()=>{try{await addToCart(product);notice.textContent="Добавлено в корзину.";}catch(error){notice.textContent=error.message;}});
  card.append(details,button,notice);
  return card;
}
function renderCatalog(items){
  const target=$("#dynamic-catalog");
  if(!target)return;
  target.replaceChildren();
  if(!items.length){target.append(element("p","Программа не найдены."));return;}
  for(const name of new Set(items.map(item=>item.category))){
    const section=element("section",undefined,"section");
    const aliases={"Искусственный интеллект":"ai","Веб-разработка":"web","Кибербезопасность":"security"};
    section.id=aliases[name]||"category-"+target.children.length;
    const grid=element("div",undefined,"card-grid");
    items.filter(item=>item.category===name).forEach(item=>grid.append(serviceCard(item)));
    section.append(element("h2",name),grid);target.append(section);
  }
  const table=$("#dynamic-price");
  table?.replaceChildren(...items.map(item=>{
    const row=element("tr");
    row.append(element("th",item.name),element("td",currency.format(item.price)));
    row.firstChild.scope="row";return row;
  }));
}
const search=$("#search-form");
if(search)search.addEventListener("submit",async event=>{
  event.preventDefault();
  try{renderCatalog((await api("search?q="+encodeURIComponent(search.elements.query.value))).items);}
  catch(error){$("#catalog-status").textContent=error.message;}
});

const feedback=$('[data-form="feedback"]');
if(feedback){
  feedback.addEventListener("submit",async event=>{
    event.preventDefault();
    const status=$("[role=status]",feedback);
    if(!user){status.textContent="Войдите в аккаунт, чтобы отправить обращение.";openAccount();return;}
    try{const response=await api("feedback","POST",formData(feedback));feedback.reset();status.textContent=response.message;}
    catch(error){status.textContent=error.message;}
  });
}

function renderCart(){
  const target=$("#cart-items");
  if(!target)return;
  target.replaceChildren();
  const status=$("#cart-status");
  if(!cart.length)target.append(element("p","Корзина пуста."));
  for(const item of cart){
    const row=element("div",undefined,"cart-row");
    const quantity=element("input");quantity.type="number";quantity.min=1;quantity.max=Math.max(item.quantity,item.available||1);quantity.value=item.quantity;
    quantity.setAttribute("aria-label","Количество: "+item.name);
    const remove=element("button","Удалить","button button_outline");
    quantity.addEventListener("change",async()=>{
      try{await updateCart(cart.map(x=>x.alias===item.alias?{...x,quantity:Number(quantity.value)}:x));}
      catch(error){status.textContent=error.message;renderCart();}
    });
    remove.addEventListener("click",async()=>{try{await updateCart(cart.filter(x=>x.alias!==item.alias));}catch(error){status.textContent=error.message;}});
    row.append(element("strong",item.name),element("span",currency.format(item.price)),quantity,remove);
    target.append(row);
  }
  $("#cart-total").textContent=currency.format(cart.reduce((sum,item)=>sum+Number(item.price)*item.quantity,0));
  $("#checkout").disabled=!cart.length;
}
$("#checkout")?.addEventListener("click",async()=>{
  if(!user){openAccount();return;}
  try{const result=await api("checkout","POST",{});cart=[];saveCart(cart);updateBadge();renderCart();$("#cart-status").textContent=result.message;}
  catch(error){$("#cart-status").textContent=error.message;}
});
function profileSubmit(id,endpoint,method){
  const form=$(id);
  if(!form)return;
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    try{await api(endpoint,method,formData(form));$("output",form).textContent="Изменения сохранены.";if(endpoint==="password")form.reset();}
    catch(error){$("output",form).textContent=error.message;}
  });
}
profileSubmit("#profile-form","profile","PUT");
profileSubmit("#password-form","password","POST");
$("#logout")?.addEventListener("click",async()=>{await api("logout","POST",{});localStorage.removeItem("tech-next-cart");location.assign("/index.html");});
function fillList(id,items,format){
  const target=$(id);if(!target)return;
  target.replaceChildren(...(items.length?items.map(item=>element("li",format(item))):[element("li","Пока нет записей.")]));
}
async function initialize(){
  try{user=await api("profile");}catch{user=null;}
  cart=user?(await api("cart")).items:readCart();
  if(user){accountButton.textContent="Кабинет";saveCart(cart);}
  updateBadge();renderCart();
  if($("#dynamic-catalog")||feedback){
    catalog=(await api("search")).items;
    renderCatalog(catalog);
    if(feedback){
      const subject=feedback.elements.subject;
      subject.replaceChildren(new Option("Выберите тему",""),new Option("Общий вопрос","general"),new Option("Отзыв о конференции","feedback"));
      catalog.forEach(p=>subject.add(new Option(p.name,p.alias)));
      subject.value=new URLSearchParams(location.search).get("service")||"";
      if(user){feedback.elements.name.value=user.name;feedback.elements.email.value=user.email;}
    }
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
  if($("#profile-form")&&user){
    $("#profile-form").elements.name.value=user.name;$("#profile-form").elements.email.value=user.email;
    $("#admin-link").hidden=user.role!=="admin";
    const [feedbacks,actions,orders]=await Promise.all([api("feedback"),api("actions"),api("orders")]);
    fillList("#feedback-list",feedbacks.items,x=>x.subject+" — "+x.message+" ("+x.status+")"+(x.rating?" · "+x.rating+"/5":""));
    fillList("#actions-list",actions.items,x=>new Date(x.created_at).toLocaleString("ru-RU")+" — "+x.action);
    fillList("#orders-list",orders.items,x=>"Регистрация № "+x.id+" — "+x.positions.map(p=>p.name+" × "+p.quantity).join(", "));
    $("#session-info").textContent="Поиск: "+(actions.search_history.join(", ")||"—")+" · Просмотры: "+(actions.last_viewed.join(", ")||"—");
  }
  if(new URLSearchParams(location.search).has("login"))openAccount();
}
initialize().catch(error=>{const target=$("#catalog-status")||$("#cart-status")||accountStatus;target.textContent=error.message;});

const slider=$("#clinic-slider");
if(slider){
  const slides=[...slider.querySelectorAll("[data-slide]")];let index=0;
  function show(next){index=(next+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);$("#slide-number").textContent=(index+1)+" / "+slides.length;}
  $("#slide-prev").addEventListener("click",()=>show(index-1));$("#slide-next").addEventListener("click",()=>show(index+1));show(0);
}

