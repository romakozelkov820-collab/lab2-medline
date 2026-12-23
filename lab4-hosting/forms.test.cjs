const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const appPath = path.resolve(__dirname, '../lab2-conference/app.js');

function fixture() {
  const events = {};
  const create = () => ({
    events: {}, attrs: {}, value: '', hidden: false, disabled: false,
    classList: { active: false, toggle(key, value) { this.active = value; } },
    addEventListener(type, cb) { this.events[type] = cb; },
    setAttribute(key, value) { this.attrs[key] = value; },
    getAttribute(key) { return this.attrs[key]; },
    removeAttribute(key) { delete this.attrs[key]; },
    setCustomValidity(value) { this.error = value; },
    focus() {}, reset() {}, contains() { return false; },
    reportValidity() { return true; }
  });
  const button = create(), menu = create(), account = create(), header = create();
  const status = create(), reg = create(), login = create(), accountButton = create(), close = create();
  const pass = create(), confirmation = create(), submit = create(), feedback = create(), subject = create(), feedbackStatus = create();
  const switchButton = create(), loginPanel = create(), regPanel = create(), heading = { ...create(), id: 'account-login-title' };
  switchButton.dataset = {accountSwitch:'register'};
  loginPanel.dataset = {accountView:'login'};regPanel.dataset = {accountView:'register'};
  button.attrs['aria-controls']='main-nav';button.attrs['aria-expanded']='false';
  reg.elements={password:pass,password_confirm:confirmation,email:create()};
  login.elements={email:create(),password:create()};
  subject.options=[{value:'ai-intro'}];feedback.elements={subject};
  reg.querySelector=login.querySelector=()=>submit;
  feedback.querySelector=s=>s.includes('submit')?submit:feedbackStatus;
  header.querySelector=s=>s==='[data-menu]'?button:accountButton;
  account.querySelector=s=>({'[data-account-status]':status,'[data-form="register"]':reg,'[data-form="login"]':login,'[data-account-close]':close})[s];
  account.querySelectorAll=s=>s==='[data-account-view]'?[loginPanel,regPanel]:[switchButton];
  account.showModal=()=>account.open=true;account.close=()=>{account.open=false;account.events.close()};
  const document={querySelector:s=>s==='[data-header]'?header:s==='[data-form="feedback"]'?feedback:subject,getElementById:s=>s==='main-nav'?menu:s==='account'?account:heading,addEventListener:(k,cb)=>events[k]=cb};
  const context=vm.createContext({document,matchMedia:()=>({addEventListener:(k,cb)=>events.media=cb}),window:{setTimeout:cb=>cb()},URLSearchParams,location:{search:'?service=ai-intro'}});
  new vm.Script(fs.readFileSync(appPath,'utf8'),{filename:appPath}).runInContext(context);
  const event={preventDefault(){},target:{}};
  return {button,menu,account,status,reg,login,accountButton,close,pass,confirmation,submit,feedback,subject,feedbackStatus,switchButton,loginPanel,regPanel,events,event};
}
test('меню открывается и закрывается кнопкой, Escape и изменением ширины',()=>{
  const f=fixture();f.button.events.click();assert.equal(f.button.attrs['aria-expanded'],'true');
  f.events.keydown({key:'Escape'});assert.equal(f.button.attrs['aria-expanded'],'false');
  f.button.events.click();f.events.click(f.event);assert.equal(f.menu.classList.active,false);
  f.button.events.click();f.events.media();assert.equal(f.menu.classList.active,false);
});
test('регистрация: несовпадение паролей, переключение формы и отправка',()=>{
  const f=fixture();f.accountButton.events.click();f.switchButton.events.click();
  f.pass.value='Pass1234';f.confirmation.value='other';f.confirmation.events.input();
  assert.equal(f.confirmation.error,'Пароли должны совпадать.');
  f.confirmation.value='Pass1234';f.confirmation.events.input();assert.equal(f.confirmation.error,'');
  f.reg.events.submit(f.event);assert.match(f.status.textContent,/Поля регистрации прошли/);assert.equal(f.loginPanel.hidden,false);
  f.login.events.submit(f.event);assert.match(f.status.textContent,/Поля входа прошли/);
  f.close.events.click();assert.equal(f.account.open,false);
});
test('форма обращения выбирает тему и завершает загрузку',()=>{
  const f=fixture();assert.equal(f.subject.value,'ai-intro');f.feedback.events.submit(f.event);
  assert.match(f.feedbackStatus.textContent,/Форма прошла проверку/);assert.equal(f.submit.disabled,false);
});
