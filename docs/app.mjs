import {stages, summarize, money} from './model.mjs';
const $ = id => document.getElementById(id);
const set = (id,value) => { $(id).textContent=value; };
const make = (tag, cls, value) => {
  const node=document.createElement(tag); if (cls) node.className=cls;
  if (value !== undefined) node.textContent=value; return node;
};
let data, stage=1, filter='all';
function product(item) {
  const pending=item.status === 'pending';
  const li=make('li',pending?'product pending':'product');
  const main=make('div','product-main');
  const requested=make('div','requested'); requested.append(make('span','item-number',String(item.id).padStart(2,'0')),make('span','',item.clientName)); main.append(requested);
  if(pending) main.append(make('p','offer waiting','Ожидает подбора'),make('p','delivery','Срок отгрузки пока неизвестен'));
  else main.append(make('p','offer',item.supplierName),make('p','delivery',`${item.supplierSku} · ${item.shippingEta}`));
  li.append(main);
  for(const [label,value] of [['Кол-во',`${item.quantity} ${item.unit}`],['Цена за ед.',money(item.unitPriceKopecks)],['Сумма',money(item.lineTotalKopecks)]]){
    const cell=make('div','cell'); cell.append(make('span','cell-label',label),make('span','cell-value',value)); li.append(cell);
  }
  return li;
}
function render(){
  const stats=summarize(data,stage), current=stages[stage];
  set('stage',current.title); set('stage-text',current.description); set('action',current.action);
  $('accept').hidden=stage!==2;
  const steps=stages.map((s,i)=>{const li=make('li',i<stage?'done':i===stage?'now':'future'); if(i===stage)li.setAttribute('aria-current','step'); const mark=make('span','step-mark',i<stage?'✓':String(i+1)); mark.setAttribute('aria-hidden','true'); li.append(mark,make('span','step-name',s.name));return li;});
  $('stepper').replaceChildren(...steps);
  set('all-count',String(stats.items.length)); set('pending-count',String(stats.pending));
  const shown=filter==='pending'?stats.items.filter(i=>i.status==='pending'):stats.items;
  $('products').replaceChildren(...shown.map(product)); set('filter-summary',`Показано позиций: ${shown.length}`);
  document.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===filter)));
  set('total',stats.matched ? money(stats.total) : 'Ещё не рассчитан');
  set('total-note',stats.matched?'Учитываем только 9 подобранных позиций. Итог может измениться, если подберём последнюю.':'Цены появятся после подбора товаров.');
  set('matched',`Подобрано ${stats.matched} из ${stats.items.length}`);
  const meter=$('meter'); meter.setAttribute('aria-valuenow',stats.matched); meter.setAttribute('aria-valuemax',stats.items.length); meter.firstElementChild.style.width=`${stats.matched/stats.items.length*100}%`;
  set('payment',stage===0?'Счёт не выставлен':'Не оплачен');
  set('invoice-note',stage===0?'Для этого этапа счёт ещё не сформирован.':'Учебный счёт только на подобранные товары. Не оплачивайте его.');
  $('download').hidden=stage===0;
}
async function load(){
  const response=await fetch('./assets/order.json'); if(!response.ok) throw new Error('order');
  data=await response.json(); set('number','№'+data.number); set('invoice-number',data.invoice.number);
  const fields=[['Компания',data.payer.name],['ИНН',data.payer.inn],['КПП',data.payer.kpp],['Адрес',data.payer.address],['Почта',data.payer.email]];
  $('payer').replaceChildren(...fields.map(([title,value])=>{const div=make('div');div.append(make('dt','',title),make('dd','',value));return div;}));
  $('scenario').addEventListener('change',e=>{stage=Number(e.target.value);render();});
  $('accept').addEventListener('click',()=>{$('scenario').value='3';stage=3;render();$('scenario').focus();});
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;render();}));
  render();
}
load().catch(()=>{$('error').hidden=false;document.querySelector('.layout').hidden=true;});
