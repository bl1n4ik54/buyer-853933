import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  Building2,
  Copy,
  Check,
  ChevronDown,
  Download,
  Search,
  X,
  SlidersHorizontal,
  Info,
  FileText,
  Clock3,
  CircleCheck,
} from "lucide-react";
import {
  order,
  scenario,
  scenarios,
  stages,
  money,
  filter,
  type Item,
} from "./order";
import "@fontsource-variable/inter";
import "./style.css";

const { payer: p, invoice: d } = order;
const fields = {
  Организация: p.name,
  ИНН: p.inn,
  КПП: p.kpp,
  Адрес: p.address,
  "Электронная почта": p.email,
};
function CopyButton({ value, label }: { value: string; label: string }) {
  const [msg, set] = useState("");
  const timer = useRef(0);
  return (
    <>
      <button
        title={label}
        aria-label={label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            set("Скопировано");
          } catch {
            set("Браузер запретил копирование");
          }
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => set(""), 2000);
        }}
      >
        <Copy size={17} />
      </button>
      <span role="status" className={msg ? "toast" : ""}>
        {msg}
      </span>
    </>
  );
}
function App() {
  const [index, set] = useState(0);
  const s = scenario(index);
  const payment = (
    <span className={s.paid ? "pill ok" : "pill wait"}>
      {s.paid ? <CircleCheck /> : <Clock3 />}
      {s.paid ? "Оплачено" : "Не оплачено"}
    </span>
  );
  return (
    <>
      <header>
        <div className="wrap flex items-center gap-3">
          <Layers color="#55e4cc" size={32} />
          <strong className="text-xl">Поставка</strong>
          <span className="hidden sm:block border-l border-slate-600 pl-5 ml-2 text-slate-300">
            Кабинет покупателя
          </span>
          <span className="ml-auto flex items-center gap-2">
            <Building2 size={18} />
            {p.name}
          </span>
        </div>
      </header>
      <main className="wrap">
        <div className="flex items-center justify-between flex-wrap gap-3 my-7">
          <div className="flex items-center gap-2 flex-wrap">
            <h1>Заявка №{order.number}</h1>
            <CopyButton label="Копировать номер" value={order.number} />
            <span className="pill blue">
              <i />
              {stages[s.step]}
            </span>
          </div>
          <label className="demo">
            <SlidersHorizontal size={17} />
            {index ? "Тестовый сценарий " + index : "Демо-сценарии"}
            <ChevronDown size={16} />
            <select
              aria-label="Демо-сценарии"
              value={index}
              onChange={(e) => set(+e.target.value)}
            >
              {scenarios.map((v, i) => (
                <option key={i} value={i}>
                  {i
                    ? "Тест " +
                      i +
                      " · " +
                      stages[v.step] +
                      (v.step === 3
                        ? v.paid
                          ? " · оплачено"
                          : " · не оплачено"
                        : "")
                    : "Исходная заявка"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="overview">
          <section>
            <div className="metrics">
              <div>
                Подобрано позиций
                <b>
                  {s.count} <small>из {s.items.length}</small>
                </b>
                <progress
                  value={s.count}
                  max={s.items.length}
                  aria-label="Подобрано"
                />
              </div>
              <div>
                Предварительный итог
                <b>{s.count ? money(s.total) : "Уточняется"}</b>
              </div>
              <div>
                Статус оплаты<div className="mt-2">{payment}</div>
              </div>
            </div>
            <ol>
              {stages.map((a, i) => (
                <li
                  key={a}
                  aria-current={i === s.step ? "step" : undefined}
                  className={i < s.step ? "done" : i === s.step ? "now" : ""}
                >
                  <span>{i < s.step ? <Check size={16} /> : i + 1}</span>
                  {a}
                </li>
              ))}
            </ol>
            <div className="note">
              <Info size={18} />
              {s.note}
            </div>
          </section>
          <section className="doc">
            <h2>Документы</h2>
            {s.invoice ? (
              <>
                <div className="flex items-center gap-3 my-4">
                  <div className="pdf">
                    <FileText size={23} />
                    PDF
                  </div>
                  <div>
                    <strong>Счёт №{d.number}</strong>
                    <div className="flex items-center gap-2 mt-1">
                      {money(s.total)} {payment}
                    </div>
                  </div>
                </div>
                <a download={d.filename} href={d.url}>
                  <Download size={18} />
                  Скачать счёт
                </a>
                <p className="mt-3">
                  В счёте только {s.count} подобранных позиций. {d.note}{" "}
                  {s.paid && "В PDF сохранён статус до тестовой оплаты."}
                </p>
              </>
            ) : (
              <p className="mt-4">
                Счёт пока недоступен. Он появится после подготовки предложения.
              </p>
            )}
          </section>
        </div>
        <details>
          <summary>
            <Building2 size={19} />
            Реквизиты покупателя
            <span className="hidden sm:block font-normal text-slate-600">
              {p.name}
            </span>
            <ChevronDown size={18} className="ml-auto" />
          </summary>
          <div className="flex flex-wrap gap-6 p-5 pt-1">
            {Object.entries(fields).map(([k, v]) => (
              <div key={k}>
                <p>{k}</p>
                {v}
              </div>
            ))}
            <CopyButton
              label="Копировать реквизиты"
              value={Object.entries(fields)
                .map((a) => a.join(": "))
                .join("\n")}
            />
            <p className="w-full">{p.note}</p>
          </div>
        </details>
        <Products key={index} data={s} />
        <footer className="py-6 text-slate-600">
          Учебный кабинет · Все реквизиты и документы вымышлены
        </footer>
      </main>
    </>
  );
}
function Products({ data: s }: { data: ReturnType<typeof scenario> }) {
  const [query, search] = useState(""),
    [status, choose] = useState("");
  const rows = filter(s.items, query, status);
  return (
    <section className="products">
      <div className="toolbar">
        <h2>Позиции заявки</h2>
        <div className="filters">
          {Object.entries({
            "": "Все",
            matched: "Подобраны",
            pending: "Ожидают подбора",
          }).map(([key, title]) => (
            <button
              key={key}
              aria-pressed={status === key}
              onClick={() => choose(key)}
            >
              {title} <span>{filter(s.items, "", key).length}</span>
            </button>
          ))}
        </div>
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Поиск по названию или артикулу"
            placeholder="Поиск по названию или артикулу"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => search("")}>
              <X size={15} />
            </button>
          )}
        </label>
      </div>
      {rows.length ? (
        <table>
          <thead>
            <tr>
              {[
                "№",
                "Ваша позиция",
                "Предложение поставщика",
                "Кол-во",
                "Цена за ед.",
                "Сумма",
                "Отгрузка",
                "Статус",
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <Row key={i.id} i={i} />
            ))}
          </tbody>
        </table>
      ) : (
        <div role="status" className="text-center p-8">
          Ничего не найдено{" "}
          <button
            className="text-blue-700"
            onClick={() => {
              choose("");
              search("");
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
      <div className="p-6 border-t border-slate-200 flex flex-wrap justify-between gap-3">
        <div>
          Учтено позиций во всей заявке — {s.count}. Ожидают подбора —{" "}
          {s.pending}.
          <p>
            Сотрудники продолжают подбор. Итоговая стоимость может измениться.
          </p>
        </div>
        <h2>{s.count ? money(s.total) : "Стоимость уточняется"}</h2>
      </div>
    </section>
  );
}
function Row({ i }: { i: Item }) {
  const ready = i.status === "matched";
  return (
    <tr>
      <td>{i.id}</td>
      <td>{i.clientName}</td>
      <td>
        {i.supplierName ?? "Предложения пока нет"}
        <p>{i.supplierSku}</p>
      </td>
      <td data-label="Количество">
        {i.quantity} {i.unit}
      </td>
      <td data-label="Цена за ед.">
        {i.unitPriceKopecks === null
          ? "Цена уточняется"
          : money(i.unitPriceKopecks)}
      </td>
      <td data-label="Сумма">
        {i.lineTotalKopecks === null ? "—" : money(i.lineTotalKopecks)}
      </td>
      <td data-label="Отгрузка">{i.shippingEta ?? "Срок уточняется"}</td>
      <td>
        {ready ? (
          <span className="pill ok">
            <Check />
            Подобрано
          </span>
        ) : (
          <span className="pill wait">
            <Clock3 />
            Ожидает подбора
          </span>
        )}
      </td>
    </tr>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
