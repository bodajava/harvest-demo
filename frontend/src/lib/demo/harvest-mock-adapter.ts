import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { REPORT_METAS } from '@/lib/constants';
import {
  createInitialHarvestDataset,
  type HarvestDemoDataset,
  type MonthlyFinancialPoint,
} from './harvest-dataset';

let state: HarvestDemoDataset | null = null;
let idCounter = 5000;

function getState(): HarvestDemoDataset {
  if (!state) {
    state = createInitialHarvestDataset();
  }
  return state;
}

export function getDemoSeedSnapshot(): HarvestDemoDataset {
  return getState();
}

function nextId(): string {
  idCounter += 1;
  return String(idCounter);
}

function okResponse<T>(
  config: InternalAxiosRequestConfig,
  data: T,
  status = 200,
  extraHeaders: Record<string, string> = {},
): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: 'OK',
    headers: { 'content-type': 'application/json', ...extraHeaders },
    config,
  };
}

function parseUrl(config: InternalAxiosRequestConfig): {
  path: string;
  params: URLSearchParams;
} {
  const rawUrl = config.url ?? '/';
  const [rawPath, rawQuery] = rawUrl.split('?');
  const path = rawPath.replace(/^https?:\/\/[^/]+/, '').replace(/^\/api/, '') || '/';
  const params = new URLSearchParams(rawQuery ?? '');
  if (config.params && typeof config.params === 'object') {
    for (const [k, v] of Object.entries(config.params as Record<string, unknown>)) {
      if (v !== undefined && v !== null && v !== '') {
        params.set(k, String(v));
      }
    }
  }
  return { path: path.startsWith('/') ? path : `/${path}`, params };
}

function parseBody(config: InternalAxiosRequestConfig): Record<string, any> {
  if (!config.data) return {};
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data) as Record<string, any>;
    } catch {
      return {};
    }
  }
  return config.data as Record<string, any>;
}

function paginate<T>(items: T[], params: URLSearchParams) {
  const search = (params.get('search') ?? '').trim().toLowerCase();
  const filtered = search
    ? items.filter((item) => JSON.stringify(item).toLowerCase().includes(search))
    : items;
  const page = Math.max(1, Number(params.get('page') ?? 1) || 1);
  const limit = Math.max(1, Number(params.get('limit') ?? 20) || 20);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const data = filtered.slice(start, start + limit);
  return { data, total, page, limit, totalPages };
}

function csvBlob(headers: string[], rows: (string | number | null | undefined)[][]): Blob {
  const escape = (v: string | number | null | undefined) =>
    `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))];
  return new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
}

function filterMonthlyByPeriod(
  points: MonthlyFinancialPoint[],
  year: number,
  period: string | null,
): MonthlyFinancialPoint[] {
  const yearPoints = points.filter((p) => p.fiscalYear === year);
  const fallback = yearPoints.length > 0 ? yearPoints : points.filter((p) => p.fiscalYear === 2026);
  if (period === 'q1') return fallback.filter((p) => p.month >= 1 && p.month <= 3);
  if (period === 'q2') return fallback.filter((p) => p.month >= 4 && p.month <= 6);
  if (period === 'q3') return fallback.filter((p) => p.month >= 7 && p.month <= 9);
  if (period === 'q4') return fallback.filter((p) => p.month >= 10 && p.month <= 12);
  return fallback;
}

function makeKpi(current: number, prevMonth: number, prevYear: number) {
  const growthPct = prevMonth > 0 ? +(((current - prevMonth) / prevMonth) * 100).toFixed(1) : 0;
  const trend: 'up' | 'down' | 'neutral' = growthPct > 0.2 ? 'up' : growthPct < -0.2 ? 'down' : 'neutral';
  return {
    current: +current.toFixed(2),
    previousMonth: +prevMonth.toFixed(2),
    previousYear: +prevYear.toFixed(2),
    growthPct,
    trend,
  };
}

function buildProductBreakdown(db: HarvestDemoDataset, productId: string) {
  const product = db.products.find((p) => p.id === productId) ?? db.products[0];
  const sale = product.salePrice ?? 3.5;
  const stdTotal = product.standardCost ?? +(sale * 0.54).toFixed(2);
  const rawMaterialCost = +(stdTotal * 0.52).toFixed(3);
  const packagingCost = +(stdTotal * 0.16).toFixed(3);
  const laborCost = +(stdTotal * 0.13).toFixed(3);
  const utilitiesCost = +(stdTotal * 0.05).toFixed(3);
  const overheadCost = +(stdTotal * 0.07).toFixed(3);
  const manufacturingCost = +(laborCost + utilitiesCost + overheadCost).toFixed(3);
  const warehouseCost = +(stdTotal * 0.02).toFixed(3);
  const freightCost = +(stdTotal * 0.03).toFixed(3);
  const sellingCost = +(stdTotal * 0.02).toFixed(3);
  const totalCost = +(rawMaterialCost + packagingCost + manufacturingCost + warehouseCost + freightCost + sellingCost).toFixed(3);
  const grossProfit = +(sale - (rawMaterialCost + packagingCost + manufacturingCost)).toFixed(3);
  const grossMarginPct = sale > 0 ? +((grossProfit / sale) * 100).toFixed(1) : 0;
  const netProfit = +(sale - totalCost).toFixed(3);
  const netMarginPct = sale > 0 ? +((netProfit / sale) * 100).toFixed(1) : 0;

  const actualFactor = 1.032;
  const actRaw = +(rawMaterialCost * 1.045).toFixed(3);
  const actPack = +(packagingCost * 1.02).toFixed(3);
  const actLabor = +(laborCost * 1.015).toFixed(3);
  const actUtil = +(utilitiesCost * 1.04).toFixed(3);
  const actOver = +(overheadCost * 1.01).toFixed(3);
  const actMfg = +(actLabor + actUtil + actOver).toFixed(3);
  const actWh = +(warehouseCost * actualFactor).toFixed(3);
  const actFr = +(freightCost * 1.03).toFixed(3);
  const actSell = +(sellingCost * 1.01).toFixed(3);
  const actTotal = +(actRaw + actPack + actMfg + actWh + actFr + actSell).toFixed(3);
  const actGross = +(sale - (actRaw + actPack + actMfg)).toFixed(3);
  const actGrossPct = sale > 0 ? +((actGross / sale) * 100).toFixed(1) : 0;
  const actNet = +(sale - actTotal).toFixed(3);
  const actNetPct = sale > 0 ? +((actNet / sale) * 100).toFixed(1) : 0;

  const recipe = db.bomRecipes.find((r) => r.productId === product.id && r.isActive);

  return {
    productId: product.id,
    sku: product.sku,
    name: product.name,
    bomVersion: recipe?.version ?? 'v1',
    standard: {
      rawMaterialCost,
      packagingCost,
      manufacturingCost,
      laborCost,
      utilitiesCost,
      overheadCost,
      warehouseCost,
      freightCost,
      sellingCost,
      totalCost,
      sellingPrice: sale,
      grossProfit,
      grossMarginPct,
      netProfit,
      netMarginPct,
    },
    actual: {
      rawMaterialCost: actRaw,
      packagingCost: actPack,
      manufacturingCost: actMfg,
      laborCost: actLabor,
      utilitiesCost: actUtil,
      overheadCost: actOver,
      warehouseCost: actWh,
      freightCost: actFr,
      sellingCost: actSell,
      totalCost: actTotal,
      sellingPrice: sale,
      grossProfit: actGross,
      grossMarginPct: actGrossPct,
      netProfit: actNet,
      netMarginPct: actNetPct,
    },
  };
}

function recordAudit(
  db: HarvestDemoDataset,
  entityType: string,
  entityId: string,
  action: string,
  oldValues: Record<string, any> | null,
  newValues: Record<string, any> | null,
) {
  db.auditLogs.unshift({
    id: nextId(),
    tenantId: '1',
    userId: db.authUser.id,
    userName: `${db.authUser.firstName} ${db.authUser.lastName}`,
    user: { id: db.authUser.id, name: `${db.authUser.firstName} ${db.authUser.lastName}` },
    entityType,
    entityId,
    action,
    oldValues,
    newValues,
    ipAddress: '10.24.18.10',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Harvest Web Demo',
    createdAt: new Date().toISOString(),
  });
}

function handleCrud<T extends { id: string }>(
  db: HarvestDemoDataset,
  collection: T[],
  entityType: string,
  method: string,
  id: string | undefined,
  params: URLSearchParams,
  body: Record<string, any>,
  opts?: { rawArray?: boolean; enrich?: (item: Record<string, any>) => T },
) {
  if (method === 'get') {
    if (id) {
      const found = collection.find((x) => x.id === id) ?? collection[0];
      return found ?? null;
    }
    if (opts?.rawArray) {
      const search = (params.get('search') ?? '').trim().toLowerCase();
      return search
        ? collection.filter((item) => JSON.stringify(item).toLowerCase().includes(search))
        : collection;
    }
    return paginate(collection, params);
  }
  if (method === 'post') {
    const now = new Date().toISOString();
    const raw: Record<string, any> = {
      id: nextId(),
      companyId: '1',
      tenantId: '1',
      version: 1,
      lockVersion: 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
      ...body,
    };
    const created = opts?.enrich ? opts.enrich(raw) : (raw as T);
    collection.unshift(created);
    recordAudit(db, entityType, created.id, 'create', null, body);
    return created;
  }
  if (method === 'patch' || method === 'put') {
    const idx = collection.findIndex((x) => x.id === id);
    if (idx === -1) return null;
    const prev = { ...collection[idx] };
    const merged: Record<string, any> = {
      ...collection[idx],
      ...body,
      updatedAt: new Date().toISOString(),
    };
    if (typeof merged.version === 'number') merged.version += 1;
    if (typeof merged.lockVersion === 'number') merged.lockVersion += 1;
    const updated = opts?.enrich ? opts.enrich(merged) : (merged as T);
    collection[idx] = updated;
    recordAudit(db, entityType, updated.id, 'update', prev as Record<string, any>, body);
    return updated;
  }
  if (method === 'delete') {
    const idx = collection.findIndex((x) => x.id === id);
    if (idx === -1) return { deleted: true };
    const [removed] = collection.splice(idx, 1);
    recordAudit(db, entityType, removed.id, 'delete', removed as Record<string, any>, null);
    return removed;
  }
  return null;
}

export const harvestDemoAdapter: AxiosAdapter = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  const db = getState();
  const method = (config.method ?? 'get').toLowerCase();
  const { path, params } = parseUrl(config);
  const body = parseBody(config);
  const segments = path.split('/').filter(Boolean);
  const root = segments[0] ?? '';

  // ── Auth ────────────────────────────────────────────────────────────────
  if (root === 'auth') {
    if (segments[1] === 'login') {
      return okResponse(config, {
        accessToken: 'demo-access-token',
        refreshToken: 'demo-refresh-token',
        user: {
          id: db.authUser.id,
          tenantId: db.authUser.tenantId,
          name: `${db.authUser.firstName} ${db.authUser.lastName}`,
          email: db.authUser.email,
          status: 'active',
          role: { id: '1', name: db.authUser.role },
        },
      });
    }
    if (segments[1] === 'logout') return okResponse(config, { ok: true });
    if (segments[1] === 'refresh') return okResponse(config, { accessToken: 'demo-access-token', refreshToken: 'demo-refresh-token' });
    if (segments[1] === 'profile') {
      if (body.name) {
        const parts = String(body.name).trim().split(/\s+/);
        db.authUser.firstName = parts[0] || db.authUser.firstName;
        db.authUser.lastName = parts.slice(1).join(' ');
      }
      if (body.email) db.authUser.email = String(body.email);
      return okResponse(config, { ok: true, user: db.authUser });
    }
    if (segments[1] === 'change-password') return okResponse(config, { ok: true });
  }

  // ── Tenants ─────────────────────────────────────────────────────────────
  if (root === 'tenants') {
    if (segments[1] === 'current') return okResponse(config, db.authTenant);
    return okResponse(config, handleCrud(db, db.tenants, 'Tenant', method, segments[1], params, body));
  }

  // ── Companies ───────────────────────────────────────────────────────────
  if (root === 'companies') {
    return okResponse(
      config,
      handleCrud(db, db.companies, 'Company', method, segments[1], params, body, { rawArray: true }),
    );
  }

  // ── Org Settings & AI Settings ──────────────────────────────────────────
  if (root === 'org-settings') {
    if (method === 'put' || method === 'patch') {
      if (body.location) db.orgSettings.location = { ...db.orgSettings.location, ...body.location };
      if (body.tax) db.orgSettings.tax = { ...db.orgSettings.tax, ...body.tax };
      if (body.einvoice) db.orgSettings.einvoice = { ...db.orgSettings.einvoice, ...body.einvoice };
    }
    return okResponse(config, db.orgSettings);
  }

  if (root === 'ai-settings') {
    if (method === 'post' || method === 'put') {
      db.aiSettings = {
        ...db.aiSettings,
        provider: body.provider ?? db.aiSettings.provider,
        model: body.model ?? db.aiSettings.model,
        isEnabled: body.isEnabled !== undefined ? Boolean(body.isEnabled) : db.aiSettings.isEnabled,
        configured: true,
        apiKeyMasked: body.apiKey ? `${String(body.apiKey).slice(0, 4)}••••••••••••••••DEMO` : db.aiSettings.apiKeyMasked,
      };
    }
    return okResponse(config, db.aiSettings);
  }

  // ── Dashboard ───────────────────────────────────────────────────────────
  if (root === 'dashboard') {
    const year = Number(params.get('fiscal_year') ?? 2026) || 2026;
    const period = params.get('period');
    const pts = filterMonthlyByPeriod(db.monthlyFinancials, year, period);
    const prevYearPts = filterMonthlyByPeriod(db.monthlyFinancials, year - 1, period);

    const sum = (arr: MonthlyFinancialPoint[], fn: (p: MonthlyFinancialPoint) => number) =>
      arr.reduce((acc, item) => acc + fn(item), 0);

    const rev = sum(pts, (p) => p.actualRevenue);
    const budRev = sum(pts, (p) => p.budgetRevenue);
    const fcRev = sum(pts, (p) => p.forecastRevenue);
    const cogs = sum(pts, (p) => p.actualCogs);
    const opex = sum(pts, (p) => p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities);
    const budExp = sum(pts, (p) => p.budgetCogs + p.budgetSalaries + p.budgetRent + p.budgetMarketing + p.budgetUtilities);
    const totalExp = cogs + opex;
    const grossProfit = rev - cogs;
    const netProfit = rev - totalExp;
    const ebitda = netProfit + pts.length * 4800;
    const budgetUtil = budExp > 0 ? +((totalExp / budExp) * 100).toFixed(1) : 100;
    const forecastAcc = rev > 0 ? +(100 - (Math.abs(rev - fcRev) / rev) * 100).toFixed(1) : 98.5;

    const prevRev = sum(prevYearPts, (p) => p.actualRevenue);
    const prevCogs = sum(prevYearPts, (p) => p.actualCogs);
    const prevOpex = sum(prevYearPts, (p) => p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities);
    const prevExp = prevCogs + prevOpex;
    const prevGross = prevRev - prevCogs;
    const prevNet = prevRev - prevExp;

    const lastPt = pts[pts.length - 1] ?? db.monthlyFinancials[db.monthlyFinancials.length - 1];
    const prevPt = pts[pts.length - 2] ?? lastPt;
    const lastExp = lastPt.actualCogs + lastPt.actualSalaries + lastPt.actualRent + lastPt.actualMarketing + lastPt.actualUtilities;
    const prevPtExp = prevPt.actualCogs + prevPt.actualSalaries + prevPt.actualRent + prevPt.actualMarketing + prevPt.actualUtilities;

    if (segments[1] === 'summary') {
      return okResponse(config, {
        revenue: rev,
        expenses: totalExp,
        gross_profit: grossProfit,
        net_profit: netProfit,
        cash_balance: 486250,
        budget_utilization: budgetUtil,
        forecast_accuracy: forecastAcc,
      });
    }

    if (segments[1] === 'revenue-trend') {
      return okResponse(
        config,
        pts.map((p) => ({
          period_month: p.month,
          actual: p.actualRevenue,
          budget: p.budgetRevenue,
          forecast: p.forecastRevenue,
        })),
      );
    }

    if (segments[1] === 'top-products') {
      const weights = [0.22, 0.20, 0.16, 0.13, 0.10, 0.08, 0.06, 0.05];
      return okResponse(
        config,
        db.products.slice(0, 8).map((p, idx) => ({
          id: p.id,
          name: p.name,
          value: +(rev * (weights[idx] ?? 0.04)).toFixed(2),
        })),
      );
    }

    if (segments[1] === 'top-customers') {
      const weights = [0.24, 0.21, 0.15, 0.14, 0.11, 0.07, 0.05, 0.03];
      return okResponse(
        config,
        db.customers.slice(0, 8).map((c, idx) => ({
          id: c.id,
          name: c.name,
          value: +(rev * (weights[idx] ?? 0.03)).toFixed(2),
        })),
      );
    }

    if (segments[1] === 'executive-summary') {
      const invVal = db.inventorySnapshots.reduce((s, i) => s + i.inventoryValue, 0);
      const pendingApprovalsCount = db.approvals.filter((a) => a.status === 'pending').length;
      const unreadNotifs = db.notifications.filter((n) => n.status !== 'read').length;
      return okResponse(config, {
        revenue: makeKpi(rev, rev * (prevPt.actualRevenue / (lastPt.actualRevenue || 1)), prevRev),
        grossProfit: makeKpi(grossProfit, grossProfit * 0.96, prevGross),
        netProfit: makeKpi(netProfit, netProfit * 0.95, prevNet),
        ebitda: makeKpi(ebitda, ebitda * 0.96, prevNet + prevYearPts.length * 4500),
        operatingProfit: makeKpi(netProfit + 18000, (netProfit + 18000) * 0.95, prevNet + 16000),
        cashFlow: makeKpi(netProfit * 0.88, netProfit * 0.82, prevNet * 0.85),
        cashBalance: makeKpi(486250, 448900, 362400),
        workingCapital: makeKpi(342800, 329100, 285000),
        accountsReceivable: makeKpi(214500, 206000, 189000),
        accountsPayable: makeKpi(128400, 131200, 118500),
        inventoryValue: makeKpi(invVal, invVal * 0.97, invVal * 0.91),
        inventoryCoverage: makeKpi(42, 44, 39),
        productionCost: makeKpi(cogs * 0.72, cogs * 0.70, prevCogs * 0.72),
        manufacturingCost: makeKpi(cogs, cogs * (prevPtExp / (lastExp || 1)), prevCogs),
        totalBudget: makeKpi(budRev, budRev * 0.98, sum(prevYearPts, (p) => p.budgetRevenue)),
        actualCost: makeKpi(totalExp, totalExp * 0.97, prevExp),
        remainingBudget: makeKpi(Math.max(0, budExp - totalExp), Math.max(0, budExp - totalExp) * 1.05, 0),
        budgetUtilization: makeKpi(budgetUtil, +(budgetUtil - 1.4).toFixed(1), 98.2),
        forecastAccuracy: makeKpi(forecastAcc, +(forecastAcc - 0.5).toFixed(1), 96.4),
        totalExpenses: makeKpi(totalExp, totalExp * (prevPtExp / (lastExp || 1)), prevExp),
        totalIncome: makeKpi(rev, rev * 0.96, prevRev),
        totalCustomers: makeKpi(db.customers.length, db.customers.length, db.customers.length - 1),
        totalSuppliers: makeKpi(db.suppliers.length, db.suppliers.length, db.suppliers.length - 1),
        totalProducts: makeKpi(db.products.length, db.products.length, db.products.length - 1),
        totalMaterials: makeKpi(db.materials.length, db.materials.length, db.materials.length - 1),
        totalUsers: makeKpi(db.users.length, db.users.length, db.users.length - 1),
        pendingApprovals: makeKpi(pendingApprovalsCount, pendingApprovalsCount, 1),
        notificationCount: makeKpi(unreadNotifs, unreadNotifs, 2),
        failedImports: makeKpi(0, 0, 1),
        successfulImports: makeKpi(db.actualImports.filter((i) => i.status === 'posted' || i.status === 'validated').length, 12, 12),
      });
    }

    if (segments[1] === 'module-summary') {
      return okResponse(config, {
        companies: db.companies.length,
        sites: db.sites.length,
        users: db.users.length,
        products: db.products.length,
        materials: db.materials.length,
        suppliers: db.suppliers.length,
        customers: db.customers.length,
        bomRecipes: db.bomRecipes.length,
        budgetCycles: db.budgetCycles.length,
        forecastCycles: db.forecastCycles.length,
        actualImports: db.actualImports.length,
        scenarios: db.scenarios.length,
        auditLogs: db.auditLogs.length,
        notifications: db.notifications.length,
      });
    }
  }

  // ── Product Costing ─────────────────────────────────────────────────────
  if (root === 'product-costing') {
    if (segments[1] === 'dashboard-summary') {
      const breakdowns = db.products.map((p) => buildProductBreakdown(db, p.id));
      const avgCost = breakdowns.reduce((s, b) => s + b.standard.totalCost, 0) / breakdowns.length;
      const byCost = [...breakdowns].sort((a, b) => b.standard.totalCost - a.standard.totalCost);
      const byMargin = [...breakdowns].sort((a, b) => b.standard.grossMarginPct - a.standard.grossMarginPct);
      const avgMat = breakdowns.reduce((s, b) => s + b.standard.rawMaterialCost, 0) / breakdowns.length;
      const avgPack = breakdowns.reduce((s, b) => s + b.standard.packagingCost, 0) / breakdowns.length;
      const avgMfg = breakdowns.reduce((s, b) => s + b.standard.manufacturingCost, 0) / breakdowns.length;

      return okResponse(config, {
        averageProductCost: +avgCost.toFixed(2),
        highestCostProduct: { id: byCost[0].productId, name: byCost[0].name, cost: byCost[0].standard.totalCost },
        lowestCostProduct: { id: byCost[byCost.length - 1].productId, name: byCost[byCost.length - 1].name, cost: byCost[byCost.length - 1].standard.totalCost },
        highestMarginProduct: { id: byMargin[0].productId, name: byMargin[0].name, marginPct: byMargin[0].standard.grossMarginPct },
        lowestMarginProduct: { id: byMargin[byMargin.length - 1].productId, name: byMargin[byMargin.length - 1].name, marginPct: byMargin[byMargin.length - 1].standard.grossMarginPct },
        materialCost: +avgMat.toFixed(2),
        packagingCost: +avgPack.toFixed(2),
        manufacturingCost: +avgMfg.toFixed(2),
        wasteCost: 2.15,
        costTrend: [
          { period: '2026-01', averageStandardCost: 1.84, averageActualCost: 1.89 },
          { period: '2026-03', averageStandardCost: 1.87, averageActualCost: 1.93 },
          { period: '2026-05', averageStandardCost: 1.90, averageActualCost: 1.97 },
          { period: '2026-07', averageStandardCost: 1.91, averageActualCost: 1.98 },
          { period: '2026-09', averageStandardCost: 1.93, averageActualCost: 1.99 },
          { period: '2026-11', averageStandardCost: +avgCost.toFixed(2), averageActualCost: +(avgCost * 1.032).toFixed(2) },
        ],
        top10ProfitableProducts: byMargin.slice(0, 5).map((b, i) => ({
          id: b.productId,
          name: b.name,
          profit: +(b.standard.grossProfit * (42000 - i * 5500)).toFixed(2),
        })),
        top10LossProducts: byMargin.slice(-3).reverse().map((b, i) => ({
          id: b.productId,
          name: b.name,
          profit: +(b.standard.grossProfit * (11000 - i * 1800)).toFixed(2),
        })),
      });
    }

    if (segments[1] === 'products' && segments[2]) {
      const productId = segments[2];
      const detail = buildProductBreakdown(db, productId);
      if (segments[3] === 'breakdown' || segments[3] === 'recalculate') {
        return okResponse(config, detail);
      }
      if (segments[3] === 'snapshots') {
        return okResponse(config, [
          { id: `${productId}-s1`, period: '2026-06', snapshotDate: '2026-06-30', standard: detail.standard, actual: detail.actual },
          { id: `${productId}-s2`, period: '2026-09', snapshotDate: '2026-09-30', standard: detail.standard, actual: detail.actual },
          { id: `${productId}-s3`, period: '2026-11', snapshotDate: '2026-11-30', standard: detail.standard, actual: detail.actual },
        ]);
      }
    }

    if (segments[1] === 'reports' && segments[2]) {
      const sub = segments[2];
      const breakdowns = db.products.map((p) => buildProductBreakdown(db, p.id));
      if (sub === 'product-cost-breakdown') {
        return okResponse(
          config,
          breakdowns.map((b) => ({
            sku: b.sku,
            name: b.name,
            rawMaterialCost: b.standard.rawMaterialCost,
            packagingCost: b.standard.packagingCost,
            laborCost: b.standard.laborCost,
            utilitiesCost: b.standard.utilitiesCost,
            overheadCost: b.standard.overheadCost,
            freightCost: b.standard.freightCost,
            sellingCost: b.standard.sellingCost,
            totalCost: b.standard.totalCost,
            sellingPrice: b.standard.sellingPrice,
            grossMarginPct: b.standard.grossMarginPct,
          })),
        );
      }
      if (sub === 'product-profitability') {
        return okResponse(
          config,
          breakdowns.map((b, idx) => {
            const qty = 38000 - idx * 3200;
            const revenue = +(qty * b.standard.sellingPrice).toFixed(2);
            const grossProfit = +(qty * b.standard.grossProfit).toFixed(2);
            const netProfit = +(qty * b.standard.netProfit).toFixed(2);
            return {
              sku: b.sku,
              name: b.name,
              revenue,
              quantitySold: qty,
              standardCost: b.standard.totalCost,
              actualCost: b.actual.totalCost,
              grossProfit,
              grossMarginPct: b.standard.grossMarginPct,
              netProfit,
              netMarginPct: b.standard.netMarginPct,
            };
          }),
        );
      }
      if (sub === 'cost-drivers') {
        return okResponse(config, [
          { name: 'Fruit Concentrate Spot Prices', driverType: 'raw_material', impactPct: 4.8, description: 'Apple and orange concentrate index rose across Midwest suppliers' },
          { name: 'Grade A Milk Co-op Pricing', driverType: 'raw_material', impactPct: 3.1, description: 'Seasonal dairy contract step-up in Q3-Q4' },
          { name: 'Aseptic Packaging Efficiency', driverType: 'packaging', impactPct: -1.6, description: 'New high-speed bottling line cut carton scrap rate' },
          { name: 'Plant Utilities & Cold Storage', driverType: 'manufacturing', impactPct: 1.9, description: 'Summer peak refrigeration load at Columbus & Nashville' },
        ]);
      }
      if (sub === 'standard-vs-actual') {
        return okResponse(
          config,
          breakdowns.map((b) => {
            const variance = +(b.actual.totalCost - b.standard.totalCost).toFixed(4);
            const variancePct = b.standard.totalCost > 0 ? +((variance / b.standard.totalCost) * 100).toFixed(2) : 0;
            return {
              sku: b.sku,
              name: b.name,
              standardCost: b.standard.totalCost,
              actualCost: b.actual.totalCost,
              variance,
              variancePct,
              reason: 'Raw material spot-price uplift (+3.2%) partially offset by line yield gains',
            };
          }),
        );
      }
      if (sub === 'manufacturing-cost') {
        return okResponse(
          config,
          breakdowns.map((b, idx) => ({
            sku: b.sku,
            name: b.name,
            laborCost: b.standard.laborCost,
            utilitiesCost: b.standard.utilitiesCost,
            overheadCost: b.standard.overheadCost,
            totalMfgCost: b.standard.manufacturingCost,
            productionQty: 42000 - idx * 3500,
          })),
        );
      }
      if (sub === 'packaging-cost') {
        return okResponse(
          config,
          breakdowns.map((b) => ({
            sku: b.sku,
            name: b.name,
            canBodyCost: +(b.standard.packagingCost * 0.45).toFixed(4),
            lidCost: +(b.standard.packagingCost * 0.2).toFixed(4),
            labelCost: +(b.standard.packagingCost * 0.15).toFixed(4),
            cartonCost: +(b.standard.packagingCost * 0.2).toFixed(4),
            totalPackagingCost: b.standard.packagingCost,
          })),
        );
      }
      if (sub === 'material-consumption') {
        return okResponse(
          config,
          db.materials.map((m, idx) => {
            const qty = 8500 + idx * 1450;
            const avgPrice = m.purchasePrice ?? 1.5;
            return {
              code: m.code,
              name: m.name,
              unit: db.units.find((u) => u.id === m.unitId)?.symbol ?? 'kg',
              consumedQty: qty,
              averagePrice: avgPrice,
              totalSpend: +(qty * avgPrice).toFixed(2),
            };
          }),
        );
      }
      if (sub === 'yield-analysis') {
        return okResponse(
          config,
          db.products.map((p, idx) => {
            const inputQty = 45000 - idx * 3000;
            const wastePct = +(1.6 + (idx % 3) * 0.5).toFixed(2);
            const wasteQty = Math.round(inputQty * (wastePct / 100));
            return {
              sku: p.sku,
              name: p.name,
              inputQty,
              outputQty: inputQty - wasteQty,
              wasteQty,
              yieldPct: +(100 - wastePct).toFixed(2),
              wastePct,
            };
          }),
        );
      }
    }
  }

  // ── Exchange Rates & Market Widget ──────────────────────────────────────
  if (root === 'exchange-rates') {
    if (segments[1] === 'market-widget') {
      return okResponse(config, {
        baseCurrency: 'USD',
        provider: 'frankfurter',
        lastSyncAt: '2026-12-11T15:00:00.000Z',
        rates: [
          { currency: 'EUR', rate: 1.0865, previousRate: 1.0812, change: 0.0053, changePct: 0.49, trend: 'up', lastUpdate: '2026-12-11T15:00:00.000Z', source: 'api' },
          { currency: 'GBP', rate: 1.2740, previousRate: 1.2768, change: -0.0028, changePct: -0.22, trend: 'down', lastUpdate: '2026-12-11T15:00:00.000Z', source: 'api' },
          { currency: 'CAD', rate: 0.7285, previousRate: 0.7260, change: 0.0025, changePct: 0.34, trend: 'up', lastUpdate: '2026-12-11T15:00:00.000Z', source: 'api' },
          { currency: 'MXN', rate: 0.0542, previousRate: 0.0542, change: 0.0, changePct: 0.0, trend: 'neutral', lastUpdate: '2026-12-11T15:00:00.000Z', source: 'api' },
        ],
      });
    }
    if (segments[1] === 'sync-usd' && method === 'post') {
      return okResponse(config, { rate: 1.0865, oldRate: 1.0812, scenarioCreated: false });
    }
    return okResponse(config, handleCrud(db, db.exchangeRates, 'ExchangeRate', method, segments[1], params, body));
  }

  // ── Budgets ─────────────────────────────────────────────────────────────
  if (root === 'budgets') {
    if (segments[1] === 'export') {
      const blob = csvBlob(
        ['ID', 'Name', 'Fiscal Year', 'Period Type', 'Status'],
        db.budgetCycles.map((b) => [b.id, b.name, b.fiscalYear, b.periodType, b.status]),
      );
      return okResponse(config, blob, 200, { 'content-type': 'text/csv' });
    }
    if (segments[1] && segments[2] === 'status' && method === 'patch') {
      const cycle = db.budgetCycles.find((b) => b.id === segments[1]);
      if (cycle) {
        const oldStatus = cycle.status;
        cycle.status = body.status ?? cycle.status;
        cycle.updatedAt = new Date().toISOString();
        if (cycle.status === 'approved') {
          cycle.approvedBy = `${db.authUser.firstName} ${db.authUser.lastName}`;
          cycle.approvedAt = new Date().toISOString();
        }
        recordAudit(db, 'BudgetCycle', cycle.id, 'status_change', { status: oldStatus }, { status: cycle.status });
      }
      return okResponse(config, cycle ?? null);
    }
    return okResponse(
      config,
      handleCrud(db, db.budgetCycles, 'BudgetCycle', method, segments[1], params, body, {
        enrich: (raw) => ({
          ...raw,
          status: raw.status ?? 'draft',
          createdBy: raw.createdBy ?? `${db.authUser.firstName} ${db.authUser.lastName}`,
          approvedBy: raw.approvedBy ?? null,
          approvedAt: raw.approvedAt ?? null,
          budgetLines: (raw.budgetLines ?? []).map((l: any, i: number) => ({
            id: l.id ?? `${raw.id}-bl-${i + 1}`,
            budgetCycleId: raw.id,
            siteId: l.siteId ?? null,
            costCenterId: l.costCenterId ?? null,
            productId: l.productId ?? null,
            materialId: l.materialId ?? null,
            customerId: l.customerId ?? null,
            quantity: Number(l.quantity ?? 1),
            unitPrice: Number(l.unitPrice ?? l.amount ?? 0),
            amount: Number(l.amount ?? 0),
            notes: l.notes ?? null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...l,
          })),
        }) as any,
      }),
    );
  }

  // ── Forecasts ───────────────────────────────────────────────────────────
  if (root === 'forecasts') {
    if (segments[1] === 'export') {
      const blob = csvBlob(
        ['ID', 'Name', 'Fiscal Year', 'Method', 'Status'],
        db.forecastCycles.map((f) => [f.id, f.name, f.fiscalYear, f.method, f.status]),
      );
      return okResponse(config, blob, 200, { 'content-type': 'text/csv' });
    }
    if (segments[1] === 'costing-summary' && segments[2]) {
      const cycle = db.forecastCycles.find((f) => f.id === segments[2]) ?? db.forecastCycles[0];
      const summaries = db.products.slice(0, 6).map((p, idx) => {
        const qty = 34000 - idx * 3500;
        const rev = +(qty * (p.salePrice ?? 3)).toFixed(2);
        const cogs = +(qty * (p.standardCost ?? 1.5)).toFixed(2);
        const gp = +(rev - cogs).toFixed(2);
        return {
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          forecastedRevenue: rev,
          forecastedCogs: cogs,
          forecastedGrossProfit: gp,
          forecastedGrossMarginPct: rev > 0 ? +((gp / rev) * 100).toFixed(1) : 0,
          standardCostPerUnit: p.standardCost ?? 1.5,
          forecastedQuantity: qty,
        };
      });
      const totalRev = summaries.reduce((s, x) => s + x.forecastedRevenue, 0);
      const totalCogs = summaries.reduce((s, x) => s + x.forecastedCogs, 0);
      const totalGp = totalRev - totalCogs;
      return okResponse(config, {
        forecastCycleId: cycle.id,
        forecastName: cycle.name,
        fiscalYear: cycle.fiscalYear,
        productCostSummaries: summaries,
        totals: {
          totalForecastedRevenue: +totalRev.toFixed(2),
          totalForecastedCogs: +totalCogs.toFixed(2),
          totalForecastedGrossProfit: +totalGp.toFixed(2),
          overallGrossMarginPct: totalRev > 0 ? +((totalGp / totalRev) * 100).toFixed(1) : 0,
        },
      });
    }
    if (segments[1] && segments[2] === 'status' && method === 'patch') {
      const cycle = db.forecastCycles.find((f) => f.id === segments[1]);
      if (cycle) {
        const oldStatus = cycle.status;
        cycle.status = body.status ?? cycle.status;
        cycle.updatedAt = new Date().toISOString();
        if (cycle.status === 'approved') {
          cycle.approvedBy = `${db.authUser.firstName} ${db.authUser.lastName}`;
          cycle.approvedAt = new Date().toISOString();
        }
        recordAudit(db, 'ForecastCycle', cycle.id, 'status_change', { status: oldStatus }, { status: cycle.status });
      }
      return okResponse(config, cycle ?? null);
    }
    if (segments[1] && segments[2] === 'generate' && method === 'post') {
      const cycle = db.forecastCycles.find((f) => f.id === segments[1]);
      return okResponse(config, cycle ?? null);
    }
    return okResponse(
      config,
      handleCrud(db, db.forecastCycles, 'ForecastCycle', method, segments[1], params, body, {
        enrich: (raw) => ({
          ...raw,
          status: raw.status ?? 'draft',
          method: raw.method ?? 'rolling',
          scenarioId: raw.scenarioId ?? null,
          createdBy: raw.createdBy ?? `${db.authUser.firstName} ${db.authUser.lastName}`,
          approvedBy: raw.approvedBy ?? null,
          approvedAt: raw.approvedAt ?? null,
          forecastLines: raw.forecastLines ?? [],
        }) as any,
      }),
    );
  }

  // ── Scenarios ───────────────────────────────────────────────────────────
  if (root === 'scenarios') {
    if (segments[1] === 'ai-suggestions' && method === 'post') {
      return okResponse(config, {
        scenarios: [
          {
            title: 'Dairy & Concentrate Cost Hedge (+10% Input Inflation)',
            type: 'raw_material_price_increase',
            confidence: 0.91,
            summary: 'Models a 10% supplier cost increase across Grade A Raw Milk and Fruit Concentrates while holding retail price lists flat.',
            assumptions: [
              { key: 'raw_material_inflation', value: 10, unit: 'percent', description: 'Supplier contract uplift on dairy & fruit inputs' },
              { key: 'yield_offset', value: 1.5, unit: 'percent', description: 'Line efficiency offset at Columbus Main Factory' },
            ],
            expectedImpact: {
              revenueImpactPercent: 0,
              costImpactPercent: 6.4,
              grossMarginImpactPercent: -3.2,
              netProfitImpactPercent: -8.9,
              cashFlowImpactPercent: -6.1,
            },
            recommendedActions: [
              'Lock 6-month forward pricing with Orchard Valley Concentrates',
              'Review Q1 retail price list for BlueRiver Markets (+3.5%)',
            ],
            simulationInputs: {
              rawMaterialPriceChangePercent: 10,
              currencyChangePercent: 0,
              demandChangePercent: 0,
              branchExpansionCount: 0,
            },
          },
          {
            title: 'Midwest & West Retail Expansion (+14% Volume)',
            type: 'branch_expansion',
            confidence: 0.87,
            summary: 'Adds regional cold-chain distribution hub to expand chilled beverages and yogurt placement across 140 new stores.',
            assumptions: [
              { key: 'new_hubs', value: 1, unit: 'count', description: 'Southwest Cold-Storage Hub' },
              { key: 'revenue_uplift', value: 14, unit: 'percent', description: 'Incremental annual retail volume' },
            ],
            expectedImpact: {
              revenueImpactPercent: 14.0,
              costImpactPercent: 9.8,
              grossMarginImpactPercent: 2.1,
              netProfitImpactPercent: 16.5,
              cashFlowImpactPercent: 11.2,
            },
            recommendedActions: [
              'Pre-allocate 25% extra capacity at Plant 2 Nashville',
              'Bundle launch trade promotions with Keystone Distributors',
            ],
            simulationInputs: {
              rawMaterialPriceChangePercent: 0,
              currencyChangePercent: 0,
              demandChangePercent: 14,
              branchExpansionCount: 1,
            },
          },
        ],
      });
    }
    if (segments[1] === 'simulate-preview' && method === 'post') {
      const scenario = db.scenarios.find((s) => s.id === body.scenarioId) ?? db.scenarios[0];
      const baseLines =
        body.baseType === 'forecast'
          ? (db.forecastCycles.find((f) => f.id === body.baseId)?.forecastLines ?? db.forecastCycles[0].forecastLines ?? [])
          : (db.budgetCycles.find((b) => b.id === body.baseId)?.budgetLines ?? db.budgetCycles[0].budgetLines ?? []);
      const pct = scenario?.assumptions?.percentage ?? 10;
      const subtype = scenario?.assumptions?.subtype ?? 'increase_material_prices';
      const lines = baseLines.slice(0, 24).map((l) => {
        const orig = Number(l.amount);
        let factor = 1;
        if (subtype === 'increase_material_prices' && l.accountId === '5') factor = 1 + pct / 100;
        else if (subtype === 'demand_decrease' && l.accountId === '1') factor = 1 - pct / 100;
        else if (subtype === 'currency_rate_change') factor = 1 + pct / 200;
        else if (subtype === 'branch_expansion' && l.accountId === '1') factor = 1.15;
        const sim = +(orig * factor).toFixed(2);
        return {
          accountId: l.accountId,
          siteId: l.siteId,
          costCenterId: l.costCenterId,
          productId: l.productId,
          materialId: l.materialId,
          customerId: l.customerId,
          periodMonth: l.periodMonth,
          originalAmount: orig,
          simulatedAmount: sim,
          variance: +(sim - orig).toFixed(2),
        };
      });
      const originalTotal = +lines.reduce((s, l) => s + l.originalAmount, 0).toFixed(2);
      const simulatedTotal = +lines.reduce((s, l) => s + l.simulatedAmount, 0).toFixed(2);
      const varianceAmount = +(simulatedTotal - originalTotal).toFixed(2);
      const variancePercentage = originalTotal > 0 ? +((varianceAmount / originalTotal) * 100).toFixed(2) : 0;
      return okResponse(config, { originalTotal, simulatedTotal, varianceAmount, variancePercentage, lines });
    }
    if (segments[1] === 'comparison') {
      const pts2025 = db.monthlyFinancials.filter((m) => m.fiscalYear === 2025);
      const pts2026 = db.monthlyFinancials.filter((m) => m.fiscalYear === 2026);
      const rev25 = pts2025.reduce((s, p) => s + p.actualRevenue, 0);
      const rev26 = pts2026.reduce((s, p) => s + p.actualRevenue, 0);
      const cogs25 = pts2025.reduce((s, p) => s + p.actualCogs, 0);
      const cogs26 = pts2026.reduce((s, p) => s + p.actualCogs, 0);
      const opex25 = pts2025.reduce((s, p) => s + p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities, 0);
      const opex26 = pts2026.reduce((s, p) => s + p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities, 0);
      const makeRow = (category: string, prev: number, curr: number, scenFactor: number) => {
        const scen = +(curr * scenFactor).toFixed(2);
        const variance = +(scen - curr).toFixed(2);
        return { category, previousYear: prev, currentYear: curr, scenarioValue: scen, variance, variancePct: curr > 0 ? +((variance / curr) * 100).toFixed(2) : 0 };
      };
      return okResponse(config, [
        makeRow('Sales Revenue', rev25, rev26, 1.08),
        makeRow('Cost of Goods Sold', cogs25, cogs26, 1.05),
        makeRow('Operating Expenses', opex25, opex26, 1.03),
        makeRow('Net Operating Profit', rev25 - cogs25 - opex25, rev26 - cogs26 - opex26, 1.14),
      ]);
    }
    if (segments[1] === 'costing-impact' && segments[2]) {
      const scenario = db.scenarios.find((s) => s.id === segments[2]) ?? db.scenarios[0];
      const pct = scenario?.assumptions?.percentage ?? 10;
      const affectedProducts = db.products.slice(0, 6).map((p, idx) => {
        const prevCost = p.standardCost ?? 1.5;
        const incPct = +(pct * (0.55 + (idx % 3) * 0.12)).toFixed(2);
        const newCost = +(prevCost * (1 + incPct / 100)).toFixed(3);
        const sale = p.salePrice ?? 3.0;
        const prevM = +(((sale - prevCost) / sale) * 100).toFixed(1);
        const newM = +(((sale - newCost) / sale) * 100).toFixed(1);
        const qty = 30000 - idx * 2500;
        return {
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          previousStandardCost: prevCost,
          newSimulatedStandardCost: newCost,
          costIncreaseAmount: +(newCost - prevCost).toFixed(3),
          costIncreasePct: incPct,
          previousGrossMarginPct: prevM,
          newGrossMarginPct: newM,
          profitImpact: +((prevCost - newCost) * qty).toFixed(2),
          marginImpact: +(newM - prevM).toFixed(1),
        };
      });
      const avgInc = affectedProducts.reduce((s, p) => s + p.costIncreasePct, 0) / affectedProducts.length;
      const totImpact = affectedProducts.reduce((s, p) => s + p.profitImpact, 0);
      return okResponse(config, {
        scenarioId: scenario.id,
        scenarioName: scenario.name,
        affectedProducts,
        topCostDrivers: [
          { name: 'raw_material_price', impactPct: pct, description: 'Primary agricultural & dairy input inflation' },
          { name: 'packaging_cost', impactPct: +(pct * 0.25).toFixed(1), description: 'Secondary aseptic carton adjustment' },
        ],
        summary: {
          totalProducts: db.products.length,
          affectedCount: affectedProducts.length,
          averageCostIncreasePct: +avgInc.toFixed(2),
          totalProfitImpact: +totImpact.toFixed(2),
        },
      });
    }
    return okResponse(config, handleCrud(db, db.scenarios, 'Scenario', method, segments[1], params, body));
  }

  // ── Variance Analysis ───────────────────────────────────────────────────
  if (root === 'variance') {
    const compareType = segments[1] ?? 'budget-vs-actual';
    const year = Number(params.get('fiscal_year') ?? 2026) || 2026;
    const monthFilter = params.get('period_month') ? Number(params.get('period_month')) : null;
    const accountFilter = params.get('account_id') || null;

    const pts = db.monthlyFinancials.filter(
      (p) => p.fiscalYear === year && (!monthFilter || p.month === monthFilter),
    );
    const records: any[] = [];
    for (const p of pts) {
      const items = [
        { accountId: '1', budget: p.budgetRevenue, actual: p.actualRevenue, forecast: p.forecastRevenue, siteId: '1', productId: '1', customerId: '1' },
        { accountId: '5', budget: p.budgetCogs, actual: p.actualCogs, forecast: p.forecastCogs, siteId: '1', productId: '2', customerId: '2' },
        { accountId: '9', budget: p.budgetSalaries, actual: p.actualSalaries, forecast: p.actualSalaries, siteId: '3', productId: null, customerId: null },
        { accountId: '10', budget: p.budgetMarketing, actual: p.actualMarketing, forecast: p.budgetMarketing * 1.02, siteId: '3', productId: '3', customerId: '4' },
      ];
      for (const it of items) {
        if (accountFilter && it.accountId !== accountFilter) continue;
        const avb = +(it.actual - it.budget).toFixed(2);
        const avbPct = it.budget > 0 ? +((avb / it.budget) * 100).toFixed(2) : null;
        const fvb = +(it.forecast - it.budget).toFixed(2);
        const fvbPct = it.budget > 0 ? +((fvb / it.budget) * 100).toFixed(2) : null;
        const fva = +(it.forecast - it.actual).toFixed(2);
        const fvaPct = it.actual > 0 ? +((fva / it.actual) * 100).toFixed(2) : null;
        let variance_amount = avb;
        let variance_pct = avbPct;
        if (compareType === 'budget-vs-forecast') {
          variance_amount = fvb;
          variance_pct = fvbPct;
        } else if (compareType === 'actual-vs-forecast') {
          variance_amount = fva;
          variance_pct = fvaPct;
        }
        records.push({
          company_id: '1',
          fiscal_year: p.fiscalYear,
          period_month: p.month,
          account_id: it.accountId,
          site_id: it.siteId,
          product_id: it.productId,
          customer_id: it.customerId,
          budget_amount: it.budget,
          actual_amount: it.actual,
          forecast_amount: +it.forecast.toFixed(2),
          variance_amount,
          variance_pct,
          actual_vs_budget_amount: avb,
          actual_vs_budget_pct: avbPct,
          forecast_vs_budget_amount: fvb,
          forecast_vs_budget_pct: fvbPct,
          forecast_vs_actual_amount: fva,
          forecast_vs_actual_pct: fvaPct,
        });
      }
    }

    if (segments[2] === 'export') {
      const blob = csvBlob(
        ['FY', 'Month', 'Account ID', 'Budget', 'Actual', 'Forecast', 'Variance'],
        records.map((r) => [r.fiscal_year, r.period_month, r.account_id, r.budget_amount, r.actual_amount, r.forecast_amount, r.variance_amount]),
      );
      return okResponse(config, blob, 200, { 'content-type': 'text/csv' });
    }
    return okResponse(config, paginate(records, params));
  }

  // ── Reports & Year Comparison ───────────────────────────────────────────
  if (root === 'reports') {
    const reportType = segments[1];
    if (reportType === 'meta') {
      return okResponse(config, REPORT_METAS);
    }

    if (reportType === 'year-comparison') {
      const curY = Number(params.get('currentYear') ?? 2026) || 2026;
      const prevY = Number(params.get('previousYear') ?? curY - 1) || curY - 1;
      const curPts = db.monthlyFinancials.filter((m) => m.fiscalYear === curY);
      const prevPts = db.monthlyFinancials.filter((m) => m.fiscalYear === prevY);
      const useCur = curPts.length > 0 ? curPts : db.monthlyFinancials.filter((m) => m.fiscalYear === 2026);
      const usePrev = prevPts.length > 0 ? prevPts : db.monthlyFinancials.filter((m) => m.fiscalYear === 2025);

      const agg = (arr: MonthlyFinancialPoint[]) => {
        const revenue = arr.reduce((s, p) => s + p.actualRevenue, 0);
        const cogs = arr.reduce((s, p) => s + p.actualCogs, 0);
        const expenses = arr.reduce((s, p) => s + p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities, 0);
        const grossProfit = revenue - cogs;
        const netProfit = grossProfit - expenses;
        return {
          revenue,
          cogs,
          expenses,
          grossProfit,
          netProfit,
          grossMarginPct: revenue > 0 ? +((grossProfit / revenue) * 100).toFixed(1) : 0,
          netMarginPct: revenue > 0 ? +((netProfit / revenue) * 100).toFixed(1) : 0,
        };
      };
      const c = agg(useCur);
      const p = agg(usePrev);
      const mkMetric = (metric: string, cv: number, pv: number, inverse = false) => {
        const diff = +(cv - pv).toFixed(2);
        const pct = pv > 0 ? +(((cv - pv) / pv) * 100).toFixed(1) : 0;
        const trend: 'up' | 'down' | 'neutral' = diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral';
        const good = inverse ? diff <= 0 : diff >= 0;
        return { metric, currentYearValue: cv, previousYearValue: pv, varianceAmount: diff, variancePct: pct, trend, status: good ? 'good' : 'warning' };
      };

      return okResponse(config, {
        currentYear: curY,
        previousYear: prevY,
        metrics: [
          mkMetric('revenue', c.revenue, p.revenue),
          mkMetric('cogs', c.cogs, p.cogs, true),
          mkMetric('grossProfit', c.grossProfit, p.grossProfit),
          mkMetric('expenses', c.expenses, p.expenses, true),
          mkMetric('netProfit', c.netProfit, p.netProfit),
          mkMetric('grossMarginPct', c.grossMarginPct, p.grossMarginPct),
          mkMetric('netMarginPct', c.netMarginPct, p.netMarginPct),
        ],
        monthlyComparison: useCur.map((cm, idx) => {
          const pm = usePrev[idx] ?? cm;
          const cOp = cm.actualSalaries + cm.actualRent + cm.actualMarketing + cm.actualUtilities;
          const pOp = pm.actualSalaries + pm.actualRent + pm.actualMarketing + pm.actualUtilities;
          const cGp = cm.actualRevenue - cm.actualCogs;
          const pGp = pm.actualRevenue - pm.actualCogs;
          const cNp = cGp - cOp;
          const pNp = pGp - pOp;
          return {
            period_month: cm.month,
            currentYear: { revenue: cm.actualRevenue, cogs: cm.actualCogs, expenses: cOp, grossProfit: cGp, netProfit: cNp },
            previousYear: { revenue: pm.actualRevenue, cogs: pm.actualCogs, expenses: pOp, grossProfit: pGp, netProfit: pNp },
            variance: { revenue: cm.actualRevenue - pm.actualRevenue, cogs: cm.actualCogs - pm.actualCogs, expenses: cOp - pOp, grossProfit: cGp - pGp, netProfit: cNp - pNp },
          };
        }),
        productComparison: db.products.slice(0, 6).map((prod) => {
          const curCost = prod.standardCost ?? 1.5;
          const prevCost = +(curCost * 0.96).toFixed(2);
          const diff = +(curCost - prevCost).toFixed(2);
          const sale = prod.salePrice ?? 3.0;
          const curM = +(((sale - curCost) / sale) * 100).toFixed(1);
          const prevM = +(((sale - prevCost) / sale) * 100).toFixed(1);
          return {
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            currentYearCost: curCost,
            previousYearCost: prevCost,
            varianceAmount: diff,
            variancePct: prevCost > 0 ? +((diff / prevCost) * 100).toFixed(1) : 0,
            currentYearMargin: curM,
            previousYearMargin: prevM,
            marginImpact: +(curM - prevM).toFixed(1),
          };
        }),
      });
    }

    const year = Number(params.get('fiscal_year') ?? 2026) || 2026;
    const monthFilter = params.get('period_month') ? Number(params.get('period_month')) : null;
    const yearPts = db.monthlyFinancials.filter((m) => m.fiscalYear === year);
    const pts = (yearPts.length > 0 ? yearPts : db.monthlyFinancials.filter((m) => m.fiscalYear === 2026)).filter(
      (m) => !monthFilter || m.month === monthFilter,
    );

    if (reportType === 'pl') {
      return okResponse(
        config,
        pts.map((p) => {
          const opex = p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities;
          const gp = p.actualRevenue - p.actualCogs;
          return {
            period_month: p.month,
            actual_revenue: p.actualRevenue,
            budget_revenue: p.budgetRevenue,
            forecast_revenue: p.forecastRevenue,
            actual_gross_profit: gp,
            actual_expense: opex,
            actual_net_profit: gp - opex,
          };
        }),
      );
    }
    if (reportType === 'cashflow' || reportType === 'cash-flow-forecast') {
      return okResponse(
        config,
        pts.map((p) => {
          const inflow = +(p.actualRevenue * 0.96).toFixed(2);
          const outflow = +(p.actualCogs + p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities).toFixed(2);
          const budOut = p.budgetCogs + p.budgetSalaries + p.budgetRent + p.budgetMarketing + p.budgetUtilities;
          return {
            period_month: p.month,
            actual_inflow: inflow,
            actual_outflow: outflow,
            actual_net: +(inflow - outflow).toFixed(2),
            budget_net: +(p.budgetRevenue - budOut).toFixed(2),
            forecast_net: +(p.forecastRevenue - p.forecastCogs - (p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities)).toFixed(2),
          };
        }),
      );
    }
    if (reportType === 'gross-margin') {
      return okResponse(
        config,
        pts.map((p) => {
          const gm = p.actualRevenue - p.actualCogs;
          const bgm = p.budgetRevenue - p.budgetCogs;
          return {
            period_month: p.month,
            actual_revenue: p.actualRevenue,
            actual_cogs: p.actualCogs,
            actual_margin: gm,
            actual_margin_pct: p.actualRevenue > 0 ? +((gm / p.actualRevenue) * 100).toFixed(2) : 0,
            budget_margin_pct: p.budgetRevenue > 0 ? +((bgm / p.budgetRevenue) * 100).toFixed(2) : 0,
          };
        }),
      );
    }
    if (reportType === 'net-profit') {
      return okResponse(
        config,
        pts.map((p) => {
          const opex = p.actualSalaries + p.actualRent + p.actualMarketing + p.actualUtilities;
          const np = p.actualRevenue - p.actualCogs - opex;
          const bOpex = p.budgetSalaries + p.budgetRent + p.budgetMarketing + p.budgetUtilities;
          const bnp = p.budgetRevenue - p.budgetCogs - bOpex;
          return {
            period_month: p.month,
            actual_revenue: p.actualRevenue,
            actual_net_profit: np,
            actual_net_profit_pct: p.actualRevenue > 0 ? +((np / p.actualRevenue) * 100).toFixed(2) : 0,
            budget_net_profit_pct: p.budgetRevenue > 0 ? +((bnp / p.budgetRevenue) * 100).toFixed(2) : 0,
          };
        }),
      );
    }
    if (reportType === 'budget-vs-actual') {
      const sumBudRev = pts.reduce((s, p) => s + p.budgetRevenue, 0);
      const sumActRev = pts.reduce((s, p) => s + p.actualRevenue, 0);
      const sumBudCogs = pts.reduce((s, p) => s + p.budgetCogs, 0);
      const sumActCogs = pts.reduce((s, p) => s + p.actualCogs, 0);
      const sumBudSal = pts.reduce((s, p) => s + p.budgetSalaries, 0);
      const sumActSal = pts.reduce((s, p) => s + p.actualSalaries, 0);
      const sumBudRent = pts.reduce((s, p) => s + p.budgetRent, 0);
      const sumActRent = pts.reduce((s, p) => s + p.actualRent, 0);
      const sumBudMkt = pts.reduce((s, p) => s + p.budgetMarketing, 0);
      const sumActMkt = pts.reduce((s, p) => s + p.actualMarketing, 0);
      const rows = [
        { account_code: '4000', account_name: 'Sales Revenue', budget_amount: sumBudRev, actual_amount: sumActRev, variance_amount: sumActRev - sumBudRev },
        { account_code: '5000', account_name: 'Cost of Goods Sold', budget_amount: sumBudCogs, actual_amount: sumActCogs, variance_amount: sumActCogs - sumBudCogs },
        { account_code: '6100', account_name: 'Salaries & Benefits Expense', budget_amount: sumBudSal, actual_amount: sumActSal, variance_amount: sumActSal - sumBudSal },
        { account_code: '6000', account_name: 'Facility Rent & Lease', budget_amount: sumBudRent, actual_amount: sumActRent, variance_amount: sumActRent - sumBudRent },
        { account_code: '6200', account_name: 'Marketing & Trade Promotions', budget_amount: sumBudMkt, actual_amount: sumActMkt, variance_amount: sumActMkt - sumBudMkt },
      ];
      return okResponse(config, paginate(rows, params));
    }
    if (reportType === 'product-profitability') {
      const rows = db.products.map((p, idx) => {
        const qty = 36000 - idx * 3200;
        const revenue = +(qty * (p.salePrice ?? 3)).toFixed(2);
        const cogs = +(qty * (p.standardCost ?? 1.5)).toFixed(2);
        const gm = +(revenue - cogs).toFixed(2);
        return {
          product_sku: p.sku,
          product_name: p.name,
          revenue,
          cogs,
          gross_margin: gm,
          gross_margin_pct: revenue > 0 ? +((gm / revenue) * 100).toFixed(2) : 0,
        };
      });
      return okResponse(config, paginate(rows, params));
    }

    // Generic fallback for remaining report types
    const meta = REPORT_METAS.find((m) => m.value === reportType);
    const genericRows = db.products.map((p, idx) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      revenue: +(45000 - idx * 4200),
      cogs: +(24000 - idx * 2100),
      gross_margin: +(21000 - idx * 2100),
      gross_margin_pct: 46.7,
    }));
    return okResponse(config, meta?.paginated ? paginate(genericRows, params) : genericRows);
  }

  // ── Actual Imports & Mappings ───────────────────────────────────────────
  if (root === 'actual-imports') {
    if (segments[1] === 'preview' && method === 'post') {
      const rawRows = (body.rawRows ?? []) as Record<string, any>[];
      return okResponse(
        config,
        rawRows.map((row, idx) => ({
          rowIdx: idx + 1,
          success: true,
          errors: [],
          line: {
            accountId: db.accounts[0]?.id ?? '1',
            siteId: db.sites[0]?.id ?? '1',
            costCenterId: db.costCenters[0]?.id ?? '1',
            transactionDate: String(row['Posting Date'] ?? row.Date ?? '2026-12-10'),
            quantity: Number(row.Qty ?? row.Quantity ?? 1) || 1,
            unitPrice: Number(row['Unit Price'] ?? row.Amount ?? 100) || 100,
            amount: Number(row['Amount (USD)'] ?? row.Amount ?? row['Net Sales'] ?? 1000) || 1000,
            referenceNo: String(row.Reference ?? row['Invoice #'] ?? `IMP-${idx + 1}`),
          },
        })),
      );
    }
    if (segments[1] && segments[2] === 'validate' && method === 'post') {
      const imp = db.actualImports.find((x) => x.id === segments[1]);
      if (imp) {
        const prev = imp.status;
        imp.status = 'validated';
        imp.errorLog = null;
        imp.updatedAt = new Date().toISOString();
        recordAudit(db, 'ActualImport', imp.id, 'update', { status: prev }, { status: 'validated' });
      }
      return okResponse(config, imp ?? null);
    }
    if (segments[1] && segments[2] === 'post' && method === 'post') {
      const imp = db.actualImports.find((x) => x.id === segments[1]);
      if (imp) {
        const prev = imp.status;
        imp.status = 'posted';
        imp.updatedAt = new Date().toISOString();
        recordAudit(db, 'ActualImport', imp.id, 'status_change', { status: prev }, { status: 'posted' });
      }
      return okResponse(config, imp ?? null);
    }
    return okResponse(
      config,
      handleCrud(db, db.actualImports, 'ActualImport', method, segments[1], params, body, {
        enrich: (raw) => {
          const rows = (raw.rawRows ?? []) as Record<string, any>[];
          const lines =
            raw.actualLines ??
            rows.map((r, i) => ({
              id: `${raw.id}-al-${i + 1}`,
              actualImportId: raw.id,
              accountId: db.accounts[0]?.id ?? '1',
              siteId: db.sites[0]?.id ?? '1',
              costCenterId: db.costCenters[0]?.id ?? '1',
              productId: db.products[0]?.id ?? '1',
              materialId: null,
              customerId: db.customers[0]?.id ?? '1',
              transactionDate: new Date().toISOString().slice(0, 10),
              quantity: Number(r.Qty ?? 1) || 1,
              unitPrice: Number(r['Unit Price'] ?? 100) || 100,
              amount: Number(r.Amount ?? r['Amount (USD)'] ?? 1250) || 1250,
              referenceNo: String(r.Reference ?? `IMP-${i + 1}`),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }));
          return {
            ...raw,
            status: raw.status ?? 'validated',
            errorLog: null,
            importedBy: `${db.authUser.firstName} ${db.authUser.lastName}`,
            actualLines: lines,
          } as any;
        },
      }),
    );
  }

  if (root === 'integrations' && segments[1] === 'mappings') {
    return okResponse(config, handleCrud(db, db.importMappings, 'ImportMapping', method, segments[2], params, body));
  }

  // ── Bulk Excel Import Modal endpoints ───────────────────────────────────
  if (root === 'imports' || root === 'excel-integration') {
    if (segments[1] === 'sample' || segments[1] === 'templates') {
      const blob = csvBlob(
        ['Code', 'Name', 'Category', 'Price_USD', 'Status'],
        [
          ['SAMPLE-001', 'Sample Item A', 'Beverages', '2.49', 'active'],
          ['SAMPLE-002', 'Sample Item B', 'Dairy Products', '3.99', 'active'],
        ],
      );
      return okResponse(config, blob, 200, { 'content-type': 'text/csv' });
    }
    if (segments[1] === 'preview' && method === 'post') {
      const sampleRows = [
        { rowNumber: 2, isValid: true, errors: [], data: { code: 'IMP-101', name: 'Organic Cranberry Juice 1L', salePrice: 4.50, standardCost: 2.35 } },
        { rowNumber: 3, isValid: true, errors: [], data: { code: 'IMP-102', name: 'Almond Milk Unsweetened 1L', salePrice: 3.95, standardCost: 2.05 } },
        { rowNumber: 4, isValid: true, errors: [], data: { code: 'IMP-103', name: 'Kettle Sea Salt Chips 150g', salePrice: 2.89, standardCost: 1.42 } },
      ];
      return okResponse(config, {
        summary: { total: sampleRows.length, valid: sampleRows.length, invalid: 0 },
        rows: sampleRows,
      });
    }
    if (segments[1] === 'commit' && method === 'post') {
      const rows = (body.rows ?? []) as unknown[];
      return okResponse(config, {
        expectedRows: rows.length,
        insertedRows: rows.length,
        updatedRows: 0,
        skippedRows: 0,
        failedRows: 0,
        validationFailures: 0,
        commitFailures: 0,
        unprocessedRows: 0,
        status: 'completed',
        dbVerified: true,
        beforeCount: 10,
        afterCount: 10 + rows.length,
      });
    }
  }

  // ── BOM Recipes & Production Planning ───────────────────────────────────
  if (root === 'bom-recipes') {
    if (segments[1] === 'explode' && method === 'post') {
      const reqLines = (body.salesPlanLines ?? []) as { productId: string; quantity: number }[];
      const productResults: any[] = [];
      const matTotals = new Map<string, any>();

      for (const req of reqLines) {
        const prod = db.products.find((p) => p.id === req.productId);
        if (!prod) continue;
        const recipe = db.bomRecipes.find((r) => r.productId === prod.id && r.isActive) ?? db.bomRecipes[0];
        const qty = Number(req.quantity) || 0;
        let matCost = 0;
        let wasteCost = 0;

        for (const bl of recipe.bomLines) {
          const mat = db.materials.find((m) => m.id === bl.materialId);
          const reqQty = qty * bl.qtyPerOutput;
          const wasteQty = reqQty * ((bl.wastagePct ?? 1) / 100);
          const unitPrice = bl.unitCost || mat?.purchasePrice || 1;
          const lineCost = reqQty * unitPrice;
          const lineWasteCost = wasteQty * unitPrice;
          matCost += lineCost;
          wasteCost += lineWasteCost;

          const existing = matTotals.get(bl.materialId);
          if (existing) {
            existing.requiredQty += reqQty;
            existing.wastageQty += wasteQty;
            existing.totalCost += lineCost;
            existing.wastageCost += lineWasteCost;
          } else {
            matTotals.set(bl.materialId, {
              materialId: bl.materialId,
              name: mat?.name ?? 'Material',
              code: mat?.code ?? bl.materialId,
              requiredQty: reqQty,
              unitPrice,
              totalCost: lineCost,
              wastageQty: wasteQty,
              wastageCost: lineWasteCost,
            });
          }
        }

        const laborCost = qty * recipe.laborCost;
        const overheadCost = qty * recipe.overheadCost;
        const totalCost = matCost + laborCost + overheadCost + wasteCost;
        productResults.push({
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          salesQty: qty,
          recipeVersion: recipe.version,
          materialCost: +matCost.toFixed(2),
          laborCost: +laborCost.toFixed(2),
          overheadCost: +overheadCost.toFixed(2),
          recipeWastageCost: +wasteCost.toFixed(2),
          totalCost: +totalCost.toFixed(2),
        });
      }

      const totalSalesQty = productResults.reduce((s, p) => s + p.salesQty, 0);
      const totalMaterialCost = +productResults.reduce((s, p) => s + p.materialCost, 0).toFixed(2);
      const totalLaborCost = +productResults.reduce((s, p) => s + p.laborCost, 0).toFixed(2);
      const totalOverheadCost = +productResults.reduce((s, p) => s + p.overheadCost, 0).toFixed(2);
      const totalWastageCost = +productResults.reduce((s, p) => s + p.recipeWastageCost, 0).toFixed(2);
      const grandTotalCost = +(totalMaterialCost + totalLaborCost + totalOverheadCost + totalWastageCost).toFixed(2);
      return okResponse(config, {
        products: productResults,
        materials: Array.from(matTotals.values()),
        totalSalesQty,
        totalMaterialCost,
        totalLaborCost,
        totalOverheadCost,
        totalWastageCost,
        grandTotalCost,
        capacityUtilizationPct: Math.min(98, +(45 + (totalSalesQty / 1000) * 1.8).toFixed(1)),
      });
    }
    return okResponse(
      config,
      handleCrud(db, db.bomRecipes, 'BomRecipe', method, segments[1], params, body, {
        enrich: (raw) => {
          const prod = db.products.find((p) => p.id === raw.productId);
          return {
            ...raw,
            product: prod,
            bomLines: (raw.bomLines ?? []).map((l: any, idx: number) => {
              const m = db.materials.find((x) => x.id === l.materialId);
              const q = Number(l.qtyPerOutput ?? l.qty ?? 1);
              return {
                id: l.id ?? `${raw.id}-bl-${idx + 1}`,
                materialId: l.materialId,
                qty: q,
                qtyPerOutput: q,
                unitCost: Number(l.unitCost ?? m?.purchasePrice ?? 0),
                wastagePct: Number(l.wastagePct ?? 0),
                yieldPct: Number(l.yieldPct ?? 100),
                costCategory: l.costCategory ?? 'Raw Material',
                material: m ? { id: m.id, code: m.code, name: m.name, purchasePrice: m.purchasePrice ?? 0 } : undefined,
              };
            }),
          } as any;
        },
      }),
    );
  }

  if (root === 'production-plans') {
    if (segments[1] === 'save-from-explosion' && method === 'post') {
      const items = (body.items ?? []) as { productId: string; plannedQty: number; estimatedCost: number }[];
      const site = db.sites.find((s) => s.id === String(body.siteId));
      for (const it of items) {
        const prod = db.products.find((p) => p.id === it.productId);
        db.productionPlans.unshift({
          id: nextId(),
          companyId: '1',
          siteId: String(body.siteId ?? '1'),
          productId: it.productId,
          planSource: 'manual',
          fiscalYear: Number(body.fiscalYear ?? 2026),
          periodMonth: Number(body.periodMonth ?? 1),
          plannedQty: it.plannedQty,
          estimatedCost: it.estimatedCost,
          site: site ? { id: site.id, name: site.name } : null,
          product: prod ? { id: prod.id, name: prod.name, sku: prod.sku } : null,
        });
      }
      return okResponse(config, { saved: items.length });
    }
    return okResponse(config, handleCrud(db, db.productionPlans, 'ProductionPlan', method, segments[1], params, body));
  }

  // ── Headcount Plans ─────────────────────────────────────────────────────
  if (root === 'headcount-plans') {
    if (segments[1] === 'summary' && segments[2]) {
      const cycleId = segments[2];
      const plans = db.headcountPlans.filter((h) => h.budgetCycleId === cycleId);
      const active = plans.length > 0 ? plans : db.headcountPlans;
      const grandHeadcount = active.reduce((s, p) => s + p.headcount, 0);
      const grandTotalCost = active.reduce((s, p) => s + p.totalCost, 0);
      const deptMap = new Map<string, number>();
      for (const p of active) {
        const dept = p.department || 'General';
        deptMap.set(dept, (deptMap.get(dept) ?? 0) + p.totalCost);
      }
      const monthly = Array.from({ length: 12 }, (_, idx) => {
        const m = idx + 1;
        const inMonth = active.filter((p) => p.periodMonth <= m);
        return {
          month: m,
          headcount: inMonth.reduce((s, p) => s + p.headcount, 0),
          totalCost: inMonth.reduce((s, p) => s + p.totalCost, 0),
        };
      });
      return okResponse(config, {
        grandHeadcount,
        grandTotalCost,
        byDepartment: Array.from(deptMap.entries()).map(([dept, cost]) => ({ dept, cost })),
        monthly,
      });
    }
    if (method === 'get' && !segments[1]) {
      const cycleId = params.get('cycleId');
      const filtered = cycleId ? db.headcountPlans.filter((h) => h.budgetCycleId === cycleId) : db.headcountPlans;
      return okResponse(config, filtered.length > 0 ? filtered : db.headcountPlans);
    }
    return okResponse(
      config,
      handleCrud(db, db.headcountPlans, 'HeadcountPlan', method, segments[1], params, body, {
        enrich: (raw) => {
          const hc = Number(raw.headcount ?? 1);
          const basic = Number(raw.basicSalary ?? 0);
          const allow = Number(raw.allowances ?? 0);
          const ins = Number(raw.socialInsurance ?? 0);
          return {
            ...raw,
            headcount: hc,
            basicSalary: basic,
            allowances: allow,
            socialInsurance: ins,
            totalCost: (basic + allow + ins) * hc,
          } as any;
        },
      }),
    );
  }

  // ── Inventory ───────────────────────────────────────────────────────────
  if (root === 'inventory') {
    const buildCoverage = () =>
      db.inventorySnapshots.map((s, idx) => {
        const isProd = Boolean(s.productId);
        const avgDailyUsage = +(isProd ? 420 - idx * 35 : 145 - idx * 12);
        const safeDaily = Math.max(18, avgDailyUsage);
        const coverageDays = Math.min(365, Math.round(s.qtyOnHand / safeDaily));
        return {
          id: s.id,
          siteName: s.site?.name ?? 'Main Warehouse',
          itemId: s.productId ?? s.materialId ?? s.id,
          name: s.product?.name ?? s.material?.name ?? 'Item',
          codeOrSku: s.product?.sku ?? s.material?.code ?? 'SKU',
          type: isProd ? ('product' as const) : ('material' as const),
          qtyOnHand: s.qtyOnHand,
          value: s.inventoryValue,
          avgDailyUsage: safeDaily,
          coverageDays,
        };
      });

    if (segments[1] === 'coverage') {
      return okResponse(config, buildCoverage());
    }
    if (segments[1] === 'slow-moving') {
      const cov = buildCoverage();
      return okResponse(
        config,
        cov
          .filter((_, idx) => idx % 3 === 0)
          .map((c, i) => ({ ...c, coverageDays: Math.max(95, c.coverageDays + 45), status: i === 0 ? 'critical' : 'warning' })),
      );
    }
    if (segments[1] === 'snapshots') {
      if (method === 'post') {
        const site = db.sites.find((s) => s.id === body.siteId);
        const prod = body.productId ? db.products.find((p) => p.id === body.productId) : null;
        const mat = body.materialId ? db.materials.find((m) => m.id === body.materialId) : null;
        const created = {
          id: nextId(),
          siteId: body.siteId ?? '2',
          productId: body.productId ?? null,
          materialId: body.materialId ?? null,
          snapshotDate: body.snapshotDate ?? new Date().toISOString().slice(0, 10),
          qtyOnHand: Number(body.qtyOnHand ?? 0),
          inventoryValue: Number(body.inventoryValue ?? 0),
          site: site ? { id: site.id, name: site.name } : null,
          product: prod ? { id: prod.id, name: prod.name, sku: prod.sku } : null,
          material: mat ? { id: mat.id, name: mat.name, code: mat.code } : null,
        };
        db.inventorySnapshots.unshift(created);
        return okResponse(config, created);
      }
      return okResponse(config, db.inventorySnapshots);
    }
  }

  // ── Notifications & Alerts ──────────────────────────────────────────────
  if (root === 'notifications') {
    if (segments[1] === 'alerts') {
      return okResponse(config, paginate(db.alerts.filter((a) => !a.isArchived), params));
    }
    if (segments[1] === 'rules') {
      return okResponse(config, handleCrud(db, db.notificationRules, 'NotificationRule', method, segments[2], params, body));
    }
    if (segments[1] === 'mark-all-read' && method === 'post') {
      db.notifications.forEach((n) => {
        n.status = 'read';
        n.readAt = new Date().toISOString();
      });
      return okResponse(config, { ok: true });
    }
    if (segments[1] && segments[2] === 'read' && method === 'patch') {
      const n = db.notifications.find((x) => x.id === segments[1]);
      if (n) {
        n.status = 'read';
        n.readAt = new Date().toISOString();
      }
      return okResponse(config, n ?? null);
    }
    return okResponse(config, paginate(db.notifications, params));
  }

  if (root === 'alerts') {
    if (segments[1] === 'mark-all-read' && method === 'post') {
      db.alerts.forEach((a) => { a.isRead = true; });
      return okResponse(config, { ok: true });
    }
    if (segments[1] === 'bulk-read' && method === 'patch') {
      const ids = new Set<string>(body.ids ?? []);
      db.alerts.forEach((a) => { if (ids.has(a.id)) a.isRead = true; });
      return okResponse(config, { count: ids.size });
    }
    if (segments[1] === 'bulk-archive' && method === 'patch') {
      const ids = new Set<string>(body.ids ?? []);
      db.alerts.forEach((a) => { if (ids.has(a.id)) a.isArchived = true; });
      return okResponse(config, { count: ids.size });
    }
    if (segments[1] === 'bulk-delete' && method === 'delete') {
      const ids = new Set<string>(body.ids ?? []);
      db.alerts = db.alerts.filter((a) => !ids.has(a.id));
      return okResponse(config, { count: ids.size });
    }
    if (segments[1] && segments[2] === 'read' && method === 'patch') {
      const a = db.alerts.find((x) => x.id === segments[1]);
      if (a) a.isRead = true;
      return okResponse(config, a ?? null);
    }
    if (segments[1] && segments[2] === 'archive' && method === 'patch') {
      const a = db.alerts.find((x) => x.id === segments[1]);
      if (a) a.isArchived = true;
      return okResponse(config, a ?? null);
    }
    let list = db.alerts.filter((a) => !a.isArchived);
    if (params.get('isRead') === 'true') list = list.filter((a) => a.isRead);
    if (params.get('isRead') === 'false') list = list.filter((a) => !a.isRead);
    if (params.get('category')) list = list.filter((a) => a.category === params.get('category'));
    if (params.get('priority')) list = list.filter((a) => a.priority === params.get('priority'));
    return okResponse(config, paginate(list, params));
  }

  // ── Approvals ───────────────────────────────────────────────────────────
  if (root === 'approvals') {
    if (segments[1] && segments[2] === 'status' && method === 'patch') {
      const item = db.approvals.find((a) => a.id === segments[1]);
      if (item) {
        const oldStatus = item.status;
        item.status = body.action === 'approve' ? 'approved' : 'rejected';
        item.approvedBy = `${db.authUser.firstName} ${db.authUser.lastName}`;
        item.approvedAt = new Date().toISOString();
        if (body.comments) item.comments = String(body.comments);
        recordAudit(db, 'Approval', item.id, 'status_change', { status: oldStatus }, { status: item.status, comments: item.comments });
      }
      return okResponse(config, item ?? null);
    }
    const statusFilter = params.get('status');
    const list = statusFilter ? db.approvals.filter((a) => a.status === statusFilter) : db.approvals;
    return okResponse(config, paginate(list, params));
  }

  // ── Audit Logs ──────────────────────────────────────────────────────────
  if (root === 'audit-logs') {
    let list = [...db.auditLogs];
    if (params.get('entityType')) list = list.filter((l) => l.entityType === params.get('entityType'));
    if (params.get('action')) list = list.filter((l) => l.action === params.get('action'));
    if (segments[1] === 'export') {
      const blob = csvBlob(
        ['ID', 'Timestamp', 'Operator', 'Action', 'Entity Type', 'Entity ID', 'IP Address'],
        list.map((l) => [l.id, l.createdAt, l.userName ?? l.user?.name ?? l.userId, l.action, l.entityType, l.entityId, l.ipAddress]),
      );
      return okResponse(config, blob, 200, { 'content-type': 'text/csv' });
    }
    return okResponse(config, paginate(list, params));
  }

  // ── Support Contact ─────────────────────────────────────────────────────
  if (root === 'support' && segments[1] === 'contact') {
    return okResponse(config, { ok: true });
  }

  // ── Roles & Users ───────────────────────────────────────────────────────
  if (root === 'roles') {
    return okResponse(
      config,
      handleCrud(db, db.roles, 'Role', method, segments[1], params, body, {
        rawArray: true,
        enrich: (raw) => ({ ...raw, _count: raw._count ?? { users: 0 } }) as any,
      }),
    );
  }

  if (root === 'users') {
    return okResponse(
      config,
      handleCrud(db, db.users, 'User', method, segments[1], params, body, {
        enrich: (raw) => {
          const role = db.roles.find((r) => r.id === raw.roleId);
          return { ...raw, roleName: role?.name ?? raw.roleName ?? 'User' } as any;
        },
      }),
    );
  }

  // ── Standard CRUD Endpoints ─────────────────────────────────────────────
  if (root === 'sites') return okResponse(config, handleCrud(db, db.sites, 'Site', method, segments[1], params, body));
  if (root === 'units') return okResponse(config, handleCrud(db, db.units, 'Unit', method, segments[1], params, body));
  if (root === 'accounts') return okResponse(config, handleCrud(db, db.accounts, 'Account', method, segments[1], params, body));
  if (root === 'cost-centers') return okResponse(config, handleCrud(db, db.costCenters, 'CostCenter', method, segments[1], params, body));
  if (root === 'product-categories') return okResponse(config, handleCrud(db, db.productCategories, 'ProductCategory', method, segments[1], params, body));
  if (root === 'suppliers') return okResponse(config, handleCrud(db, db.suppliers, 'Supplier', method, segments[1], params, body));
  if (root === 'customer-sectors') return okResponse(config, handleCrud(db, db.customerSectors, 'CustomerSector', method, segments[1], params, body));
  if (root === 'products') return okResponse(config, handleCrud(db, db.products, 'Product', method, segments[1], params, body));
  if (root === 'materials') return okResponse(config, handleCrud(db, db.materials, 'Material', method, segments[1], params, body));
  if (root === 'kpi-targets') {
    return okResponse(
      config,
      handleCrud(db, db.kpiTargets, 'KpiTarget', method, segments[1], params, body, {
        enrich: (raw) => {
          const site = raw.siteId ? db.sites.find((s) => s.id === String(raw.siteId)) : null;
          return { ...raw, site: site ? { id: site.id, name: site.name } : raw.site ?? null } as any;
        },
      }),
    );
  }
  if (root === 'promotions') {
    return okResponse(
      config,
      handleCrud(db, db.promotions, 'Promotion', method, segments[1], params, body, {
        enrich: (raw) => {
          const prod = raw.productId ? db.products.find((p) => p.id === raw.productId) : null;
          const bud = Number(raw.budgetAmt ?? 0);
          const inc = Number(raw.incrementalRevenue ?? 0);
          const roi = bud > 0 && inc > 0 ? (((inc - bud) / bud) * 100).toFixed(1) : raw.roi ?? null;
          return {
            ...raw,
            discountPct: raw.discountPct != null ? String(raw.discountPct) : null,
            discountAmt: raw.discountAmt != null ? String(raw.discountAmt) : null,
            budgetAmt: raw.budgetAmt != null ? String(raw.budgetAmt) : null,
            actualCost: raw.actualCost != null ? String(raw.actualCost) : null,
            incrementalRevenue: raw.incrementalRevenue != null ? String(raw.incrementalRevenue) : null,
            roi,
            product: prod ? { id: prod.id, name: prod.name } : raw.product ?? null,
          } as any;
        },
      }),
    );
  }
  if (root === 'raw-material-prices') {
    return okResponse(
      config,
      handleCrud(db, db.rawMaterialPrices, 'RawMaterialPrice', method, segments[1], params, body, {
        enrich: (raw) => {
          const mat = db.materials.find((m) => m.id === raw.materialId);
          return { ...raw, material: mat ? { id: mat.id, name: mat.name, code: mat.code } : raw.material ?? null } as any;
        },
      }),
    );
  }
  if (root === 'customers') {
    return okResponse(
      config,
      handleCrud(db, db.customers, 'Customer', method, segments[1], params, body, {
        enrich: (raw) => {
          const sec = raw.sectorId ? db.customerSectors.find((s) => s.id === raw.sectorId) : null;
          return { ...raw, sector: sec ? { id: sec.id, code: sec.code, name: sec.name } : raw.sector } as any;
        },
      }),
    );
  }
  if (root === 'customer-price-lists') {
    return okResponse(
      config,
      handleCrud(db, db.customerPriceLists, 'CustomerPriceList', method, segments[1], params, body, {
        enrich: (raw) => {
          const cust = db.customers.find((c) => c.id === raw.customerId);
          return {
            ...raw,
            version: typeof raw.version === 'string' ? raw.version : 'v1',
            status: raw.status ?? 'active',
            lines: raw.lines ?? [],
            customer: cust ? { id: cust.id, name: cust.name, code: cust.code } : raw.customer,
          } as any;
        },
      }),
    );
  }
  if (root === 'customer-monthly-discounts') {
    return okResponse(
      config,
      handleCrud(db, db.customerMonthlyDiscounts, 'CustomerMonthlyDiscount', method, segments[1], params, body, {
        enrich: (raw) => {
          const cust = db.customers.find((c) => c.id === raw.customerId);
          return { ...raw, status: raw.status ?? 'active', customer: cust ? { id: cust.id, name: cust.name, code: cust.code } : raw.customer } as any;
        },
      }),
    );
  }
  if (root === 'sector-monthly-discounts') {
    return okResponse(
      config,
      handleCrud(db, db.sectorMonthlyDiscounts, 'SectorMonthlyDiscount', method, segments[1], params, body, {
        enrich: (raw) => {
          const sec = db.customerSectors.find((s) => s.id === raw.sectorId);
          return { ...raw, status: raw.status ?? 'active', sector: sec ? { id: sec.id, name: sec.name, code: sec.code } : raw.sector } as any;
        },
      }),
    );
  }

  return okResponse(config, { data: [], total: 0, page: 1, limit: 20, totalPages: 1 });
};
