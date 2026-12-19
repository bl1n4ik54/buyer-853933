import { it, expect } from "vitest";
import { order, summary, scenario, filter, money } from "./order";
it("исходные суммы и состав", () => {
  expect(order.items).toHaveLength(10);
  expect(summary(order.items)).toEqual({
    count: 9,
    pending: 1,
    total: 13178600,
  });
  expect(order.totalKopecks).toBe(scenario(0).total);
  expect(order.items[9]).toMatchObject({
    clientName: "Тройник DN160/110 45°",
    quantity: 4,
    status: "pending",
    unitPriceKopecks: null,
    lineTotalKopecks: null,
  });
});
it("проверяет каждую строку", () => {
  for (const i of order.items.slice(0, 9))
    expect(() => summary([{ ...i, quantity: i.quantity + 1 }])).toThrow();
});
it("сохраняет копейки", () => expect(money(123)).toContain("1,23"));
it("исключает ожидание", () => expect(summary([order.items[9]]).total).toBe(0));
it("фильтрует артикул и статус", () =>
  expect(filter(order.items, " demo-00 ", "matched")).toHaveLength(9));
it("не меняет источник", () => {
  expect(scenario(1).count).toBe(0);
  expect(scenario(0).count).toBe(9);
});
it("разделяет оплату и обработку", () => {
  expect(scenario(3).step).toBe(scenario(4).step);
  expect(scenario(3).paid).not.toBe(scenario(4).paid);
});
