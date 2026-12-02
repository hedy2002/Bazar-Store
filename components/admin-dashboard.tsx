"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ItemRequestStatus, OrderStatus, RetailerCity } from "@prisma/client";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { AdminProductManager } from "@/components/admin-product-manager";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { getDirection, getIntlLocale, type AdminCopy, type StoreLocale } from "@/lib/i18n";

type AdminOrder = {
  id: string;
  status: OrderStatus;
  totalCents: number;
  currency: string;
  customerName: string;
  phoneNumber: string;
  deliveryAddress: string;
  deliveryCity: RetailerCity;
  createdAt: string;
  retailer: { name: string | null; email: string };
  profitCents: number;
};

type AdminItemRequest = {
  id: string;
  itemName: string;
  details: string | null;
  city: RetailerCity;
  status: ItemRequestStatus;
  createdAt: string;
  user: { name: string | null; email: string };
};

function money(cents: number, currency: string, locale: StoreLocale) {
  return new Intl.NumberFormat(getIntlLocale(locale), { style: "currency", currency }).format(cents / 100);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readAdminResponse(response: Response, invalidResponseMessage: string) {
  try {
    const body: unknown = await response.json();
    if (isRecord(body)) return body;
  } catch {
    throw new Error(invalidResponseMessage);
  }
  throw new Error(invalidResponseMessage);
}

function getApiError(body: Record<string, unknown>, fallback: string) {
  return typeof body.error === "string" ? body.error : fallback;
}

async function fetchAdminData(token: string, city: string, labels: AdminCopy) {
  const suffix = city ? `?city=${encodeURIComponent(city)}` : "";
  const headers = { Authorization: `Bearer ${token}` };
  let orderResponse: Response;
  let requestResponse: Response;
  try {
    [orderResponse, requestResponse] = await Promise.all([
      fetch(`/api/admin/orders${suffix}`, { headers, cache: "no-store" }),
      fetch(`/api/admin/item-requests${suffix}`, { headers, cache: "no-store" }),
    ]);
  } catch {
    throw new Error(labels.adminLoadFailed);
  }

  const [orderBody, requestBody] = await Promise.all([
    readAdminResponse(orderResponse, labels.invalidAdminResponse),
    readAdminResponse(requestResponse, labels.invalidAdminResponse),
  ]);
  if (!orderResponse.ok) {
    if (orderBody.errorCode === "ORDERS_SCHEMA_MISMATCH") throw new Error(labels.ordersSchemaError);
    if (orderBody.errorCode === "ORDERS_DATABASE_ACCESS") throw new Error(labels.ordersPermissionError);
    if (orderResponse.status >= 500) throw new Error(labels.ordersLoadFailed);
    throw new Error(getApiError(orderBody, labels.ordersLoadFailed));
  }
  if (!requestResponse.ok) throw new Error(getApiError(requestBody, labels.adminLoadFailed));
  if (!Array.isArray(orderBody.orders) || !Array.isArray(requestBody.requests)) {
    throw new Error(labels.invalidAdminResponse);
  }
  return { orders: orderBody.orders as AdminOrder[], requests: requestBody.requests as AdminItemRequest[] };
}

export function AdminDashboard({ locale, labels }: { locale: StoreLocale; labels: AdminCopy }) {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [requests, setRequests] = useState<AdminItemRequest[]>([]);
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setToken(session?.access_token ?? null);
      setEmail(session?.user.email ?? "");
      if (session) setError("");
    });
    void supabase.auth.getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setError(labels.sessionLoadFailed);
          return;
        }
        setToken(data.session?.access_token ?? null);
        setEmail(data.session?.user.email ?? "");
        setError("");
      })
      .catch(() => {
        if (active) setError(labels.sessionLoadFailed);
      });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [labels.sessionLoadFailed]);

  const refreshData = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchAdminData(token, city, labels);
      setOrders(data.orders);
      setRequests(data.requests);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load admin data.");
    }
  }, [city, labels, token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    void fetchAdminData(token, city, labels)
      .then((data) => {
        if (!active) return;
        setOrders(data.orders);
        setRequests(data.requests);
        setError("");
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load admin data.");
      });
    return () => {
      active = false;
    };
  }, [city, labels, token]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const form = event.currentTarget;
    const file = new FormData(form).get("file");
    if (!(file instanceof File)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Import failed.");
      setNotice(`Imported ${result.imported} products.`);
      form.reset();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Import failed.");
    } finally {
      setBusy(false);
    }
  }

  async function exportProducts(format: "csv" | "xlsx") {
    if (!token) return;
    setError("");
    try {
      const response = await fetch(`/api/admin/products?format=${format}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "Export failed.");
      }
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `bazar-products.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Export failed.");
    }
  }

  async function updateOrder(id: string, status: OrderStatus) {
    if (!token) return;
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const result = await response.json();
    if (!response.ok) setError(result.error ?? "Could not update order.");
    else await refreshData();
  }

  async function updateRequest(id: string, status: ItemRequestStatus) {
    if (!token) return;
    const response = await fetch("/api/admin/item-requests", {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const result = await response.json();
    if (!response.ok) setError(result.error ?? "Could not update request.");
    else await refreshData();
  }

  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    setToken(null);
    setEmail("");
  }

  if (!token) {
    return (
      <main lang={locale} dir={getDirection(locale)} className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
        <Link href={`/${locale}`} className="text-2xl font-black tracking-[-0.08em] text-forest">bazar.</Link>
        <div className="mt-5"><LocaleSwitcher locale={locale} /></div>
        <h1 className="mt-8 text-3xl font-semibold">{labels.adminSignIn}</h1>
        <p className="mt-3 text-sm leading-6 text-ink/65">
          <Link href="/login" className="font-semibold text-forest underline">{labels.adminSignIn}</Link>. {labels.adminEmailNote}
        </p>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      </main>
    );
  }

  const totalSales = orders.reduce((total, order) => total + order.totalCents, 0);
  const totalsByCurrency = orders.reduce<Record<string, { sales: number; profit: number }>>((totals, order) => {
    const current = totals[order.currency] ?? { sales: 0, profit: 0 };
    current.sales += order.totalCents;
    current.profit += order.profitCents;
    totals[order.currency] = current;
    return totals;
  }, {});

  return (
    <main lang={locale} dir={getDirection(locale)} className="mx-auto min-h-screen max-w-7xl px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
        <div>
          <Link href={`/${locale}`} className="text-sm font-bold text-forest">{locale === "en" ? "←" : "→"} {labels.storefront}</Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{labels.wholesaleAdmin}</h1>
          <p className="mt-1 text-sm text-ink/60">{email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LocaleSwitcher locale={locale} />
          <button onClick={signOut} className="min-h-11 rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold">{labels.signOut}</button>
        </div>
      </header>

      <section className="mt-7 rounded-2xl bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold">{labels.importExport}</h2>
        <p className="mt-2 text-sm leading-6 text-ink/60">
          {labels.importHelp}
        </p>
        <form onSubmit={upload} className="mt-5 flex flex-wrap items-center gap-3">
          <input required name="file" type="file" accept=".csv,.xlsx" className="min-w-0 max-w-full text-sm file:me-3 file:rounded-full file:border-0 file:bg-cream file:px-4 file:py-2" />
          <button disabled={busy} className="min-h-11 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? labels.importing : labels.importUpdate}
          </button>
          <button type="button" onClick={() => void exportProducts("csv")} className="min-h-11 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold">{labels.exportCsv}</button>
          <button type="button" onClick={() => void exportProducts("xlsx")} className="min-h-11 rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold">{labels.exportExcel}</button>
          <a href="/products-import-template.csv" download className="inline-flex min-h-11 items-center text-sm font-semibold text-forest underline">{labels.downloadTemplate}</a>
        </form>
        <p className="mt-3 text-xs text-ink/50">
          {labels.headersHelp}
        </p>
      </section>

      <AdminProductManager token={token} locale={locale} labels={labels.products} />

      {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

      <section className="mt-7 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-5">
          <p className="text-sm text-ink/60">{labels.revenue}</p>
          <div className="mt-2 space-y-1 text-2xl font-semibold">
            {Object.entries(totalsByCurrency).map(([currency, totals]) => <p key={currency}>{money(totals.sales, currency, locale)}</p>)}
            {!Object.keys(totalsByCurrency).length && <p>{money(totalSales, "USD", locale)}</p>}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5">
          <p className="text-sm text-ink/60">{labels.grossProfit}</p>
          <div className="mt-2 space-y-1 text-2xl font-semibold">
            {Object.entries(totalsByCurrency).map(([currency, totals]) => <p key={currency}>{money(totals.profit, currency, locale)}</p>)}
            {!Object.keys(totalsByCurrency).length && <p>{money(0, "USD", locale)}</p>}
          </div>
          <p className="mt-1 text-xs text-ink/50">{labels.profitFootnote}</p>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">{labels.ordersDelivery}</h2>
            <p className="mt-1 text-sm text-ink/60">{labels.latestOrders}</p>
          </div>
          <select aria-label={labels.filterCity} value={city} onChange={(event) => setCity(event.target.value)} className="w-full max-w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm sm:w-auto">
            <option value="">{labels.allCities}</option>
            {Object.entries(labels.cities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="hidden overflow-x-auto rounded-2xl bg-white lg:block">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead className="bg-cream text-xs uppercase text-ink/55">
              <tr><th className="px-4 py-3">{labels.orderCustomer}</th><th className="px-4 py-3">{labels.delivery}</th><th className="px-4 py-3">{labels.sales}</th><th className="px-4 py-3">{labels.grossProfit}</th><th className="px-4 py-3">{labels.status}</th><th className="px-4 py-3">{labels.invoice}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3"><p className="font-medium">{order.customerName || order.retailer.name || order.retailer.email}</p><p className="mt-1 text-xs text-ink/60">{order.phoneNumber || order.retailer.email}</p><p className="mt-1 text-xs text-ink/50">{new Date(order.createdAt).toLocaleDateString(getIntlLocale(locale))} · {order.id.slice(-8)}</p></td>
                  <td className="max-w-64 whitespace-normal px-4 py-3"><p>{labels.cities[order.deliveryCity]}</p><p className="mt-1 text-xs text-ink/60">{order.deliveryAddress || labels.addressMissing}</p></td>
                  <td className="px-4 py-3">{money(order.totalCents, order.currency, locale)}</td>
                  <td className="px-4 py-3">{money(order.profitCents, order.currency, locale)}</td>
                  <td className="px-4 py-3">
                    <select aria-label={`Status for order ${order.id}`} value={order.status} onChange={(event) => void updateOrder(order.id, event.target.value as OrderStatus)} className="rounded-lg border border-ink/15 bg-white px-2 py-2">
                      {Object.entries(labels.orderStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3"><Link href={`/orders/${order.id}/invoice`} className="font-semibold text-forest underline">{labels.viewPrint}</Link></td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-ink/55">{labels.noOrders}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 lg:hidden">
          {orders.map((order) => (
            <article key={order.id} className="min-w-0 rounded-2xl bg-white p-4 sm:p-5">
              <div className="min-w-0">
                <p className="break-words font-semibold">{order.customerName || order.retailer.name || order.retailer.email}</p>
                <p className="mt-1 break-words text-xs text-ink/60">{order.phoneNumber || order.retailer.email}</p>
                <p className="mt-1 text-xs text-ink/50">{new Date(order.createdAt).toLocaleDateString(getIntlLocale(locale))} · {order.id.slice(-8)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-ink/10 py-3 text-sm">
                <div className="col-span-2 min-w-0">
                  <p className="text-xs text-ink/55">{labels.delivery}</p>
                  <p className="mt-1 break-words font-medium">{labels.cities[order.deliveryCity]}</p>
                  <p className="mt-1 break-words text-xs text-ink/60">{order.deliveryAddress || labels.addressMissing}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-ink/55">{labels.sales}</p>
                  <p className="mt-1 break-words font-semibold">{money(order.totalCents, order.currency, locale)}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-ink/55">{labels.grossProfit}</p>
                  <p className="mt-1 break-words font-semibold">{money(order.profitCents, order.currency, locale)}</p>
                </div>
              </div>
              <label className="mt-3 block text-sm font-medium">
                {labels.status}
                <select
                  aria-label={`Status for order ${order.id}`}
                  value={order.status}
                  onChange={(event) => void updateOrder(order.id, event.target.value as OrderStatus)}
                  className="mt-1 w-full min-w-0 rounded-lg border border-ink/15 bg-white px-3 py-2"
                >
                  {Object.entries(labels.orderStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <Link href={`/orders/${order.id}/invoice`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-forest underline">
                {labels.viewPrint}
              </Link>
            </article>
          ))}
          {!orders.length && <p className="rounded-2xl bg-white p-5 text-center text-sm text-ink/55">{labels.noOrders}</p>}
        </div>
      </section>

      <section className="mt-10 pb-16">
        <h2 className="text-2xl font-semibold">{labels.itemRequests}</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {requests.map((item) => (
            <article key={item.id} className="rounded-2xl bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{item.itemName}</h3>
                  <p className="mt-1 text-xs text-ink/55">{item.user.name || item.user.email} · {labels.cities[item.city]}</p>
                </div>
                <select aria-label={`Status for ${item.itemName}`} value={item.status} onChange={(event) => void updateRequest(item.id, event.target.value as ItemRequestStatus)} className="rounded-lg border border-ink/15 bg-white px-2 py-2 text-sm">
                  {Object.entries(labels.requestStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
              {item.details && <p className="mt-3 whitespace-pre-wrap text-sm text-ink/70">{item.details}</p>}
            </article>
          ))}
          {!requests.length && <p className="rounded-2xl bg-white p-5 text-sm text-ink/55">{labels.noRequests}</p>}
        </div>
      </section>
    </main>
  );
}
