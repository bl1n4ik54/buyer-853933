import order from "./order.json";
export { order };
export type Item = (typeof order.items)[number];
export const stages = [
  "Заявка получена",
  "Подбор товаров",
  "Подготовка предложения",
  "Предложение и счёт готовы",
  "Передано на исполнение",
];
export const scenarios = [
  {
    step: 1,
    paid: order.paymentStatus === "paid",
    note: "Подбираем последний товар. Вы можете проверить предложения и скачать счёт по готовым позициям.",
  },
  {
    step: 0,
    paid: false,
    note: "Мы получили список товаров. Проверьте реквизиты покупателя и дождитесь начала подбора.",
  },
  {
    step: 2,
    paid: false,
    note: "Сверяем цены и сроки по девяти товарам. Дождитесь подготовки счёта.",
  },
  {
    step: 3,
    paid: false,
    note: "Проверьте предложение и скачайте счёт на девять товаров. Последний товар подбираем отдельно.",
  },
  {
    step: 3,
    paid: true,
    note: "Оплата девяти товаров подтверждена. Дождитесь передачи в работу. Подбор тройника продолжается.",
  },
  {
    step: 4,
    paid: true,
    note: "Готовим девять товаров к отгрузке. Проверьте сроки в списке. Тройник подбираем отдельно.",
  },
];
export function scenario(index: number) {
  const s = scenarios[index];
  const items = s.step
    ? order.items
    : order.items.map((i) => ({
        ...i,
        status: "pending",
        supplierName: null,
        supplierSku: null,
        shippingEta: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
      }));
  return {
    ...s,
    items,
    invoice: index === 0 || s.step >= 3,
    ...summary(items),
  };
}
export function summary(items: Item[]) {
  let count = 0,
    total = 0;
  for (const i of items) {
    if (i.status !== "matched") continue;
    const price = i.unitPriceKopecks;
    if (
      price === null ||
      !Number.isSafeInteger(price) ||
      i.quantity <= 0 ||
      !Number.isSafeInteger(i.quantity) ||
      price * i.quantity !== i.lineTotalKopecks
    )
      throw Error("Проверьте позицию №" + i.id);
    count++;
    total += i.lineTotalKopecks;
  }
  return { count, total, pending: items.length - count };
}
const format = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const money = (n: number) => format.format(n / 100);
export const filter = (items: Item[], q: string, status: string) =>
  items.filter(
    (i) =>
      (!status || i.status === status) &&
      [i.clientName, i.supplierName, i.supplierSku].some((n) =>
        n?.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  );
