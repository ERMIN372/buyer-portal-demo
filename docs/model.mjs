export const stages = [
  {name:'Получена', title:'Заявка получена', description:'Зарегистрировали заявку. Следующий шаг: начнём искать товары у поставщиков.', action:'Пока ничего. Ждите начала подбора.'},
  {name:'Подбор', title:'Подбираем товары', description:'Большая часть товаров уже подобрана. По оставшейся позиции уточняем предложение.', action:'Пока ничего. Ждите результатов подбора.'},
  {name:'Проверка', title:'Проверьте предложение', description:'Предложение готово по 9 позициям. Одну позицию пока не включили в счёт.', action:'Проверьте и примите частичное предложение.'},
  {name:'Принята', title:'Частичное предложение принято', description:'Подтверждены только 9 подобранных позиций. Оставшаяся по-прежнему в подборе.', action:'Скачайте учебный счёт. Оплата не нужна.'}
];
export function summarize(data, stage) {
  const items = data.items.map(item => stage !== 0 ? item : {...item, status:'pending', supplierName:null, supplierSku:null, unitPriceKopecks:null, lineTotalKopecks:null, shippingEta:null});
  const priced = items.filter(item => item.status === 'matched');
  return {items, matched:priced.length, pending:items.length-priced.length, total:priced.reduce((sum,item)=>sum+item.lineTotalKopecks,0)};
}
const rubles = new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',minimumFractionDigits:0,maximumFractionDigits:2});
export const money = kopecks => kopecks == null ? '—' : rubles.format(kopecks/100);
