import type {
  Account,
  ActualImport,
  ActualLine,
  Alert,
  Approval,
  AuditLogRecord,
  BomRecipe,
  BudgetCycle,
  BudgetLine,
  Company,
  CostCenter,
  Customer,
  CustomerMonthlyDiscount,
  CustomerPriceList,
  CustomerSector,
  ExchangeRate,
  ForecastCycle,
  ForecastLine,
  HeadcountPlan,
  ImportMapping,
  InventorySnapshot,
  KpiTarget,
  Material,
  Notification,
  NotificationRule,
  Product,
  ProductCategory,
  ProductionPlan,
  Promotion,
  RawMaterialPrice,
  Role,
  Scenario,
  SectorMonthlyDiscount,
  Site,
  Supplier,
  Tenant as ApiTenant,
  Unit,
  User,
} from '@/types/api';
import type { AuthUser, Tenant as AuthTenant } from '@/lib/auth-context';

export interface DemoBomLine {
  id: string;
  materialId: string;
  qty: number;
  qtyPerOutput: number;
  unitCost: number;
  wastagePct: number;
  yieldPct: number;
  costCategory: string;
  material?: { id: string; code: string; name: string; purchasePrice: number };
}

export interface DemoBomRecipe extends Omit<BomRecipe, 'bomLines'> {
  bomLines: DemoBomLine[];
}

export interface DemoAuditLogRecord extends AuditLogRecord {
  userName?: string | null;
  user?: { id: string; name: string } | null;
}

export interface DemoOrgSettings {
  location: {
    country: string;
    city: string;
    governorate: string;
    address: string;
    postalCode: string;
  };
  tax: {
    commercialRegistration: string;
    taxNumber: string;
  };
  einvoice: {
    enabled: boolean;
    country: string;
    environment: string;
    etaClientId: string;
    etaClientSecret: string;
    activityCode: string;
    branchCode: string;
    invoiceTypes: { code: string; name: string; country: string; enabled: boolean }[];
  };
}

export interface DemoAiSettings {
  provider: string;
  apiKeyMasked: string;
  model: string;
  isEnabled: boolean;
  configured: boolean;
}

export interface MonthlyFinancialPoint {
  fiscalYear: number;
  month: number;
  budgetRevenue: number;
  actualRevenue: number;
  forecastRevenue: number;
  budgetCogs: number;
  actualCogs: number;
  forecastCogs: number;
  budgetSalaries: number;
  actualSalaries: number;
  budgetRent: number;
  actualRent: number;
  budgetMarketing: number;
  actualMarketing: number;
  budgetUtilities: number;
  actualUtilities: number;
}

export interface HarvestDemoDataset {
  authUser: AuthUser;
  authTenant: AuthTenant;
  tenants: ApiTenant[];
  companies: (Company & { legalName?: string; taxNumber?: string })[];
  roles: Role[];
  users: User[];
  sites: Site[];
  units: Unit[];
  accounts: Account[];
  costCenters: CostCenter[];
  suppliers: Supplier[];
  customerSectors: CustomerSector[];
  customers: Customer[];
  productCategories: ProductCategory[];
  products: Product[];
  materials: Material[];
  rawMaterialPrices: RawMaterialPrice[];
  bomRecipes: DemoBomRecipe[];
  customerPriceLists: CustomerPriceList[];
  customerMonthlyDiscounts: CustomerMonthlyDiscount[];
  sectorMonthlyDiscounts: SectorMonthlyDiscount[];
  scenarios: Scenario[];
  budgetCycles: BudgetCycle[];
  forecastCycles: ForecastCycle[];
  actualImports: ActualImport[];
  importMappings: ImportMapping[];
  headcountPlans: HeadcountPlan[];
  productionPlans: ProductionPlan[];
  inventorySnapshots: InventorySnapshot[];
  promotions: Promotion[];
  kpiTargets: KpiTarget[];
  exchangeRates: ExchangeRate[];
  approvals: Approval[];
  notificationRules: NotificationRule[];
  notifications: Notification[];
  alerts: Alert[];
  auditLogs: DemoAuditLogRecord[];
  orgSettings: DemoOrgSettings;
  aiSettings: DemoAiSettings;
  monthlyFinancials: MonthlyFinancialPoint[];
}

const NOW_ISO = '2026-12-10T14:30:00.000Z';

// ---------------------------------------------------------------------------
// Canonical 24-month financial series (2025 + 2026) in USD
// All KPIs, charts, budget lines, actual imports, forecasts, variance & reports
// derive from this single source of truth so totals always match rows.
// ---------------------------------------------------------------------------
const MONTHLY_FINANCIALS: MonthlyFinancialPoint[] = [
  // FY2025 (12 months)
  { fiscalYear: 2025, month: 1, budgetRevenue: 112000, actualRevenue: 118400, forecastRevenue: 116000, budgetCogs: 61600, actualCogs: 65120, forecastCogs: 63800, budgetSalaries: 20500, actualSalaries: 21000, budgetRent: 10000, actualRent: 10000, budgetMarketing: 6800, actualMarketing: 7100, budgetUtilities: 3200, actualUtilities: 3150 },
  { fiscalYear: 2025, month: 2, budgetRevenue: 115000, actualRevenue: 114200, forecastRevenue: 116500, budgetCogs: 63250, actualCogs: 63950, forecastCogs: 64075, budgetSalaries: 20500, actualSalaries: 21000, budgetRent: 10000, actualRent: 10000, budgetMarketing: 6900, actualMarketing: 6800, budgetUtilities: 3200, actualUtilities: 3280 },
  { fiscalYear: 2025, month: 3, budgetRevenue: 122000, actualRevenue: 129500, forecastRevenue: 126000, budgetCogs: 67100, actualCogs: 71225, forecastCogs: 69300, budgetSalaries: 21000, actualSalaries: 21200, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7200, actualMarketing: 7600, budgetUtilities: 3300, actualUtilities: 3350 },
  { fiscalYear: 2025, month: 4, budgetRevenue: 125000, actualRevenue: 127800, forecastRevenue: 127000, budgetCogs: 68750, actualCogs: 70290, forecastCogs: 69850, budgetSalaries: 21000, actualSalaries: 21500, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7400, actualMarketing: 7300, budgetUtilities: 3300, actualUtilities: 3250 },
  { fiscalYear: 2025, month: 5, budgetRevenue: 132000, actualRevenue: 138600, forecastRevenue: 136000, budgetCogs: 72600, actualCogs: 75540, forecastCogs: 74800, budgetSalaries: 21500, actualSalaries: 21800, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7800, actualMarketing: 8100, budgetUtilities: 3400, actualUtilities: 3450 },
  { fiscalYear: 2025, month: 6, budgetRevenue: 138000, actualRevenue: 141200, forecastRevenue: 140000, budgetCogs: 75900, actualCogs: 76950, forecastCogs: 77000, budgetSalaries: 21500, actualSalaries: 21800, budgetRent: 10000, actualRent: 10000, budgetMarketing: 8000, actualMarketing: 8250, budgetUtilities: 3500, actualUtilities: 3600 },
  { fiscalYear: 2025, month: 7, budgetRevenue: 140000, actualRevenue: 144500, forecastRevenue: 143000, budgetCogs: 77000, actualCogs: 78750, forecastCogs: 78650, budgetSalaries: 22000, actualSalaries: 22200, budgetRent: 10000, actualRent: 10000, budgetMarketing: 8100, actualMarketing: 8400, budgetUtilities: 3600, actualUtilities: 3720 },
  { fiscalYear: 2025, month: 8, budgetRevenue: 136000, actualRevenue: 137900, forecastRevenue: 138500, budgetCogs: 74800, actualCogs: 75845, forecastCogs: 76175, budgetSalaries: 22000, actualSalaries: 22200, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7900, actualMarketing: 7750, budgetUtilities: 3600, actualUtilities: 3650 },
  { fiscalYear: 2025, month: 9, budgetRevenue: 130000, actualRevenue: 133400, forecastRevenue: 132000, budgetCogs: 71500, actualCogs: 72700, forecastCogs: 72600, budgetSalaries: 22000, actualSalaries: 22400, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7500, actualMarketing: 7600, budgetUtilities: 3400, actualUtilities: 3380 },
  { fiscalYear: 2025, month: 10, budgetRevenue: 135000, actualRevenue: 142800, forecastRevenue: 140000, budgetCogs: 74250, actualCogs: 77825, forecastCogs: 77000, budgetSalaries: 22500, actualSalaries: 22600, budgetRent: 10000, actualRent: 10000, budgetMarketing: 7800, actualMarketing: 8050, budgetUtilities: 3400, actualUtilities: 3420 },
  { fiscalYear: 2025, month: 11, budgetRevenue: 142000, actualRevenue: 149200, forecastRevenue: 147500, budgetCogs: 78100, actualCogs: 80570, forecastCogs: 81125, budgetSalaries: 22500, actualSalaries: 22800, budgetRent: 10000, actualRent: 10000, budgetMarketing: 8200, actualMarketing: 8500, budgetUtilities: 3500, actualUtilities: 3550 },
  { fiscalYear: 2025, month: 12, budgetRevenue: 148000, actualRevenue: 156500, forecastRevenue: 154000, budgetCogs: 81400, actualCogs: 84510, forecastCogs: 84700, budgetSalaries: 22500, actualSalaries: 23000, budgetRent: 10000, actualRent: 10000, budgetMarketing: 8600, actualMarketing: 8900, budgetUtilities: 3600, actualUtilities: 3680 },
  // FY2026 (12 months)
  { fiscalYear: 2026, month: 1, budgetRevenue: 128000, actualRevenue: 134500, forecastRevenue: 132000, budgetCogs: 69120, actualCogs: 71950, forecastCogs: 70620, budgetSalaries: 22000, actualSalaries: 22400, budgetRent: 10500, actualRent: 10500, budgetMarketing: 7600, actualMarketing: 7850, budgetUtilities: 3500, actualUtilities: 3420 },
  { fiscalYear: 2026, month: 2, budgetRevenue: 132000, actualRevenue: 136800, forecastRevenue: 135500, budgetCogs: 71280, actualCogs: 73180, forecastCogs: 72490, budgetSalaries: 22000, actualSalaries: 22400, budgetRent: 10500, actualRent: 10500, budgetMarketing: 7800, actualMarketing: 7600, budgetUtilities: 3500, actualUtilities: 3540 },
  { fiscalYear: 2026, month: 3, budgetRevenue: 140000, actualRevenue: 147200, forecastRevenue: 145000, budgetCogs: 75600, actualCogs: 78015, forecastCogs: 76850, budgetSalaries: 22500, actualSalaries: 22800, budgetRent: 10500, actualRent: 10500, budgetMarketing: 8200, actualMarketing: 8500, budgetUtilities: 3600, actualUtilities: 3580 },
  { fiscalYear: 2026, month: 4, budgetRevenue: 146000, actualRevenue: 151400, forecastRevenue: 150000, budgetCogs: 78840, actualCogs: 80240, forecastCogs: 79500, budgetSalaries: 22500, actualSalaries: 23000, budgetRent: 10500, actualRent: 10500, budgetMarketing: 8400, actualMarketing: 8300, budgetUtilities: 3600, actualUtilities: 3620 },
  { fiscalYear: 2026, month: 5, budgetRevenue: 154000, actualRevenue: 162800, forecastRevenue: 160000, budgetCogs: 83160, actualCogs: 86280, forecastCogs: 84800, budgetSalaries: 23000, actualSalaries: 23200, budgetRent: 10500, actualRent: 10500, budgetMarketing: 8800, actualMarketing: 9100, budgetUtilities: 3700, actualUtilities: 3760 },
  { fiscalYear: 2026, month: 6, budgetRevenue: 162000, actualRevenue: 168900, forecastRevenue: 166500, budgetCogs: 87480, actualCogs: 89515, forecastCogs: 88245, budgetSalaries: 23000, actualSalaries: 23400, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9200, actualMarketing: 9450, budgetUtilities: 3800, actualUtilities: 3890 },
  { fiscalYear: 2026, month: 7, budgetRevenue: 165000, actualRevenue: 171500, forecastRevenue: 169800, budgetCogs: 89100, actualCogs: 90895, forecastCogs: 89990, budgetSalaries: 23500, actualSalaries: 23600, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9400, actualMarketing: 9600, budgetUtilities: 3900, actualUtilities: 4050 },
  { fiscalYear: 2026, month: 8, budgetRevenue: 158000, actualRevenue: 163200, forecastRevenue: 162000, budgetCogs: 85320, actualCogs: 87310, forecastCogs: 86670, budgetSalaries: 23500, actualSalaries: 23600, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9000, actualMarketing: 8850, budgetUtilities: 3900, actualUtilities: 3980 },
  { fiscalYear: 2026, month: 9, budgetRevenue: 152000, actualRevenue: 159600, forecastRevenue: 157500, budgetCogs: 82080, actualCogs: 84590, forecastCogs: 83475, budgetSalaries: 23500, actualSalaries: 23800, budgetRent: 10500, actualRent: 10500, budgetMarketing: 8700, actualMarketing: 8900, budgetUtilities: 3700, actualUtilities: 3690 },
  { fiscalYear: 2026, month: 10, budgetRevenue: 160000, actualRevenue: 168400, forecastRevenue: 166000, budgetCogs: 86400, actualCogs: 89250, forecastCogs: 87980, budgetSalaries: 24000, actualSalaries: 24200, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9100, actualMarketing: 9350, budgetUtilities: 3700, actualUtilities: 3740 },
  { fiscalYear: 2026, month: 11, budgetRevenue: 168000, actualRevenue: 176500, forecastRevenue: 174000, budgetCogs: 90720, actualCogs: 93545, forecastCogs: 92220, budgetSalaries: 24000, actualSalaries: 24400, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9500, actualMarketing: 9800, budgetUtilities: 3800, actualUtilities: 3850 },
  { fiscalYear: 2026, month: 12, budgetRevenue: 175000, actualRevenue: 184200, forecastRevenue: 181500, budgetCogs: 94500, actualCogs: 97625, forecastCogs: 96195, budgetSalaries: 24000, actualSalaries: 24500, budgetRent: 10500, actualRent: 10500, budgetMarketing: 9800, actualMarketing: 10100, budgetUtilities: 3900, actualUtilities: 3940 },
];

export function createInitialHarvestDataset(): HarvestDemoDataset {
  const authUser: AuthUser = {
    id: '1',
    email: 'admin@northwindfoods.example',
    firstName: 'Alex',
    lastName: 'Morgan',
    tenantId: '1',
    role: 'Super Admin',
  };

  const authTenant: AuthTenant = {
    id: '1',
    name: 'Northwind Foods',
    plan: {
      id: '3',
      name: 'Enterprise',
      code: 'enterprise',
    },
  };

  const tenants: ApiTenant[] = [
    {
      id: '1',
      name: 'Northwind Foods',
      slug: 'northwind-foods',
      createdAt: '2025-01-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
  ];

  const companies: (Company & { legalName?: string; taxNumber?: string })[] = [
    {
      id: '1',
      name: 'Northwind Foods Inc.',
      legalName: 'Northwind Foods Incorporated',
      code: 'NWF',
      currency: 'USD',
      fiscalYearStart: 1,
      taxNumber: 'EIN-36-4829104',
      tenantId: '1',
      createdAt: '2025-01-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '2',
      name: 'Northwind Cold Chain LLC',
      legalName: 'Northwind Cold Chain Logistics LLC',
      code: 'NWCC',
      currency: 'USD',
      fiscalYearStart: 1,
      taxNumber: 'EIN-36-4829188',
      tenantId: '1',
      createdAt: '2025-03-15T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
  ];

  const roles: Role[] = [
    { id: '1', name: 'Super Admin', permissions: { all: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Chief Financial Officer (CFO)', permissions: { financial: true, reports: true, budget: true, forecast: true, approvals: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'FP&A Manager', permissions: { budget: true, forecast: true, reports: true, analytics: true, scenarios: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'Financial Analyst', permissions: { read: true, budget: true, reports: true, variance: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Sales Manager', permissions: { sales: true, customers: true, promotions: true, read: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', name: 'Production Manager', permissions: { production: true, bom: true, inventory: true, read: true }, _count: { users: 1 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', name: 'Procurement Manager', permissions: { procurement: true, suppliers: true, materials: true, read: true }, _count: { users: 0 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '8', name: 'Branch Manager', permissions: { branch: true, inventory: true, read: true }, _count: { users: 0 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '9', name: 'Warehouse Manager', permissions: { inventory: true, warehouse: true, read: true }, _count: { users: 0 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '10', name: 'Auditor', permissions: { read: true, auditLogs: true, reports: true }, _count: { users: 0 }, createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const users: User[] = [
    { id: '1', name: 'Alex Morgan', email: 'admin@northwindfoods.example', phone: '+1 (312) 555-0101', roleId: '1', roleName: 'Super Admin', status: 'active', lastLoginAt: '2026-12-12T08:15:00.000Z', createdAt: '2025-01-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Michael Carter', email: 'm.carter@northwindfoods.example', phone: '+1 (312) 555-0102', roleId: '2', roleName: 'Chief Financial Officer (CFO)', status: 'active', lastLoginAt: '2026-12-11T16:40:00.000Z', createdAt: '2025-01-05T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'Emily Brooks', email: 'e.brooks@northwindfoods.example', phone: '+1 (312) 555-0103', roleId: '3', roleName: 'FP&A Manager', status: 'active', lastLoginAt: '2026-12-12T07:50:00.000Z', createdAt: '2025-01-10T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'Daniel Reyes', email: 'd.reyes@northwindfoods.example', phone: '+1 (614) 555-0104', roleId: '4', roleName: 'Financial Analyst', status: 'active', lastLoginAt: '2026-12-11T14:22:00.000Z', createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Olivia Grant', email: 'o.grant@northwindfoods.example', phone: '+1 (312) 555-0105', roleId: '5', roleName: 'Sales Manager', status: 'active', lastLoginAt: '2026-12-10T11:05:00.000Z', createdAt: '2025-02-15T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', name: 'Ryan Mitchell', email: 'r.mitchell@northwindfoods.example', phone: '+1 (614) 555-0106', roleId: '6', roleName: 'Production Manager', status: 'active', lastLoginAt: '2026-12-11T09:30:00.000Z', createdAt: '2025-03-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const sites: Site[] = [
    { id: '1', name: 'Main Factory', type: 'factory', region: 'Midwest', address: '4200 Industrial Pkwy, Columbus, OH 43228', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Main Warehouse', type: 'warehouse', region: 'Midwest', address: '1850 Logistics Dr, Indianapolis, IN 46241', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'HQ Office', type: 'office', region: 'Midwest', address: '225 W Wacker Dr, Chicago, IL 60606', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'East Coast Office', type: 'office', region: 'Northeast', address: '800 Broad St, Newark, NJ 07102', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-02-10T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Plant 2', type: 'factory', region: 'South', address: '3100 Briley Pkwy, Nashville, TN 37214', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-02-10T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', name: 'West Distribution Hub', type: 'warehouse', region: 'West', address: '7400 Electric Ave, Reno, NV 89506', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-04-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', name: 'South Regional Sales', type: 'branch', region: 'South', address: '1401 Elm St, Dallas, TX 75202', status: 'active', companyId: '1', tenantId: '1', createdAt: '2025-05-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const units: Unit[] = [
    { id: '1', name: 'Kilogram', symbol: 'kg', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Metric Ton', symbol: 'ton', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'Piece', symbol: 'pcs', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'Liter', symbol: 'L', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Case', symbol: 'cs', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', name: 'Carton', symbol: 'ctn', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', name: 'Labor Hour', symbol: 'hr', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const accounts: Account[] = [
    { id: '1', code: '4000', name: 'Sales Revenue', accountType: 'revenue', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', code: '4001', name: 'Retail Beverage Sales', accountType: 'revenue', parentId: '1', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', code: '4002', name: 'Wholesale Dairy Sales', accountType: 'revenue', parentId: '1', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', code: '4003', name: 'Private Label & Snacks Revenue', accountType: 'revenue', parentId: '1', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', code: '5000', name: 'Cost of Goods Sold', accountType: 'expense', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', code: '5001', name: 'Direct Labor Cost', accountType: 'expense', parentId: '5', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', code: '5002', name: 'Manufacturing Overhead', accountType: 'expense', parentId: '5', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '8', code: '6000', name: 'Facility Rent & Lease', accountType: 'expense', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '9', code: '6100', name: 'Salaries & Benefits Expense', accountType: 'expense', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '10', code: '6200', name: 'Marketing & Trade Promotions', accountType: 'expense', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '11', code: '6300', name: 'Plant Utilities & Power', accountType: 'expense', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '12', code: '1000', name: 'Inventory Asset', accountType: 'asset', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '13', code: '1001', name: 'Cash & Operating Accounts', accountType: 'asset', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '14', code: '1002', name: 'Accounts Receivable', accountType: 'asset', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '15', code: '2000', name: 'Accounts Payable', accountType: 'liability', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '16', code: '3000', name: 'Retained Earnings', accountType: 'equity', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const costCenters: CostCenter[] = [
    { id: '1', code: 'CC_PROD', name: 'Production Operations', siteId: '1', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', code: 'CC_PACK', name: 'Bottling & Packaging', siteId: '1', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', code: 'CC_LOG', name: 'Cold Chain & Distribution', siteId: '2', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', code: 'CC_SALES', name: 'Sales & Commercial', siteId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', code: 'CC_ADMIN', name: 'Finance & Administration', siteId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', code: 'CC_QA', name: 'Quality Assurance & R&D', siteId: '5', companyId: '1', tenantId: '1', createdAt: '2025-02-15T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const suppliers: Supplier[] = [
    { id: '1', name: 'Prairie Ingredients Co.', email: 'orders@prairie-ingredients.example', phone: '+1 (515) 555-0111', companyId: '1', tenantId: '1', createdAt: '2025-01-03T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Summit Packaging Solutions', email: 'orders@summit-packaging.example', phone: '+1 (614) 555-0112', companyId: '1', tenantId: '1', createdAt: '2025-01-03T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'Golden Field Ingredients', email: 'supply@goldenfield.example', phone: '+1 (402) 555-0114', companyId: '1', tenantId: '1', createdAt: '2025-01-12T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'Harborview Dairy Co-op', email: 'orders@harborview-dairy.example', phone: '+1 (608) 555-0115', companyId: '1', tenantId: '1', createdAt: '2025-01-18T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Atlas Packaging Group', email: 'sales@atlaspack.example', phone: '+1 (317) 555-0116', companyId: '1', tenantId: '1', createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', name: 'Orchard Valley Concentrates', email: 'trade@orchardvalley.example', phone: '+1 (509) 555-0119', companyId: '1', tenantId: '1', createdAt: '2025-02-20T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const customerSectors: CustomerSector[] = [
    { id: '1', code: 'RET', name: 'Modern Retail Chains', description: 'Regional supermarkets and grocery banners', isActive: true, companyId: '1', version: 1, createdAt: '2025-01-03T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', code: 'WHS', name: 'Wholesale Distributors', description: 'Cash-and-carry and regional wholesale buyers', isActive: true, companyId: '1', version: 1, createdAt: '2025-01-03T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', code: 'FS', name: 'Foodservice & Hospitality', description: 'Cafeterias, hotels, and institutional kitchens', isActive: true, companyId: '1', version: 1, createdAt: '2025-01-05T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', code: 'NAT', name: 'National Key Accounts', description: 'Multi-region corporate retail contracts', isActive: true, companyId: '1', version: 1, createdAt: '2025-01-08T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const customers: Customer[] = [
    { id: '1', code: 'CUST-001', customerNumber: 'NW-1001', name: 'BlueRiver Markets', customerType: 'retail', email: 'buying@blueriver.example', phone: '+1 (312) 555-0201', region: 'Midwest', creditLimit: 250000, paymentTerms: 30, sectorId: '1', sector: { id: '1', code: 'RET', name: 'Modern Retail Chains' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', code: 'CUST-002', customerNumber: 'NW-1002', name: 'Lakeside Wholesale Group', customerType: 'wholesale', email: 'procurement@lakeside.example', phone: '+1 (414) 555-0202', region: 'Midwest', creditLimit: 320000, paymentTerms: 45, sectorId: '2', sector: { id: '2', code: 'WHS', name: 'Wholesale Distributors' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', code: 'CUST-003', customerNumber: 'NW-1003', name: 'Cedar Lane Grocers', customerType: 'retail', email: 'ap@cedarlane.example', phone: '+1 (614) 555-0203', region: 'Midwest', creditLimit: 180000, paymentTerms: 30, sectorId: '1', sector: { id: '1', code: 'RET', name: 'Modern Retail Chains' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-12T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', code: 'CUST-004', customerNumber: 'NW-1004', name: 'Keystone Distributors', customerType: 'distributor', email: 'orders@keystone.example', phone: '+1 (215) 555-0204', region: 'Northeast', creditLimit: 400000, paymentTerms: 45, sectorId: '2', sector: { id: '2', code: 'WHS', name: 'Wholesale Distributors' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-18T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', code: 'CUST-005', customerNumber: 'NW-1005', name: 'Redwood Foods Supply', customerType: 'distributor', email: 'ap@redwood.example', phone: '+1 (503) 555-0205', region: 'West', creditLimit: 275000, paymentTerms: 30, sectorId: '4', sector: { id: '4', code: 'NAT', name: 'National Key Accounts' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', code: 'CUST-006', customerNumber: 'NW-1006', name: 'Meridian Hospitality Group', customerType: 'other', email: 'purchasing@meridian.example', phone: '+1 (615) 555-0206', region: 'South', creditLimit: 150000, paymentTerms: 30, sectorId: '3', sector: { id: '3', code: 'FS', name: 'Foodservice & Hospitality' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-02-15T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', code: 'CUST-007', customerNumber: 'NW-1007', name: 'Summit Enterprises', customerType: 'wholesale', email: 'ap@summitent.example', phone: '+1 (214) 555-0207', region: 'South', creditLimit: 220000, paymentTerms: 45, sectorId: '2', sector: { id: '2', code: 'WHS', name: 'Wholesale Distributors' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-03-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '8', code: 'CUST-008', customerNumber: 'NW-1008', name: 'Pinnacle Pantry Markets', customerType: 'retail', email: 'buyers@pinnaclepantry.example', phone: '+1 (303) 555-0208', region: 'West', creditLimit: 195000, paymentTerms: 30, sectorId: '4', sector: { id: '4', code: 'NAT', name: 'National Key Accounts' }, isActive: true, companyId: '1', tenantId: '1', version: 1, createdAt: '2025-03-10T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const productCategories: ProductCategory[] = [
    { id: '1', name: 'Beverages', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', name: 'Dairy Products', companyId: '1', tenantId: '1', createdAt: '2025-01-02T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', name: 'Snacks', companyId: '1', tenantId: '1', createdAt: '2025-01-05T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', name: 'Frozen Foods', companyId: '1', tenantId: '1', createdAt: '2025-01-05T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', name: 'Breakfast & Grains', companyId: '1', tenantId: '1', createdAt: '2025-01-10T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const products: Product[] = [
    { id: '1', sku: 'PROD-JUICE', name: 'Apple Juice 250ml', productType: 'finished_good', salePrice: 1.45, standardCost: 0.72, isActive: true, categoryId: '1', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', sku: 'PROD-MILK', name: 'Full Cream Milk 1L', productType: 'finished_good', salePrice: 3.65, standardCost: 2.08, isActive: true, categoryId: '2', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', sku: 'PROD-OJ', name: 'Valencia Orange Juice 1L', productType: 'finished_good', salePrice: 4.20, standardCost: 2.34, isActive: true, categoryId: '1', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-10T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', sku: 'PROD-YOG', name: 'Greek Yogurt Plain 500g', productType: 'finished_good', salePrice: 4.85, standardCost: 2.55, isActive: true, categoryId: '2', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-01-15T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', sku: 'PROD-CHIPS', name: 'Sea Salt Potato Chips 80g', productType: 'finished_good', salePrice: 1.85, standardCost: 0.89, isActive: true, categoryId: '3', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', sku: 'PROD-FROZEN', name: 'Frozen Mixed Vegetables 500g', productType: 'finished_good', salePrice: 3.15, standardCost: 1.68, isActive: true, categoryId: '4', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', sku: 'PROD-OATS', name: 'Rolled Oats Cereal 750g', productType: 'finished_good', salePrice: 4.49, standardCost: 2.15, isActive: true, categoryId: '5', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-02-20T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '8', sku: 'PROD-GRANOLA', name: 'Honey Almond Granola 400g', productType: 'finished_good', salePrice: 5.75, standardCost: 3.05, isActive: true, categoryId: '5', unitId: '3', companyId: '1', tenantId: '1', createdAt: '2025-03-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const materials: Material[] = [
    { id: '1', code: 'MAT-SUGAR', name: 'Refined Cane Sugar', purchasePrice: 0.94, safetyStockQty: 2500, isActive: true, supplierId: '1', unitId: '1', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', code: 'MAT-CONCENTRATE', name: 'Apple Juice Concentrate', purchasePrice: 4.65, safetyStockQty: 1200, isActive: true, supplierId: '6', unitId: '4', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', code: 'MAT-CARTON', name: 'Aseptic Carton 250ml', purchasePrice: 0.09, safetyStockQty: 30000, isActive: true, supplierId: '2', unitId: '3', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', code: 'MAT-RAW-MILK', name: 'Grade A Raw Milk', purchasePrice: 1.48, safetyStockQty: 8000, isActive: true, supplierId: '4', unitId: '4', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-04T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', code: 'MAT-OJ-CONC', name: 'Valencia Orange Concentrate', purchasePrice: 5.40, safetyStockQty: 1000, isActive: true, supplierId: '6', unitId: '4', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-10T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '6', code: 'MAT-OIL', name: 'High-Oleic Sunflower Oil', purchasePrice: 2.55, safetyStockQty: 1800, isActive: true, supplierId: '3', unitId: '4', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-12T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '7', code: 'MAT-POTATO', name: 'Russet Chipping Potatoes', purchasePrice: 0.62, safetyStockQty: 6000, isActive: true, supplierId: '1', unitId: '1', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-15T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '8', code: 'MAT-OATS', name: 'Whole Grain Rolled Oats', purchasePrice: 1.28, safetyStockQty: 4000, isActive: true, supplierId: '3', unitId: '1', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-20T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '9', code: 'MAT-POUCH', name: 'Resealable Foil Pouch', purchasePrice: 0.14, safetyStockQty: 25000, isActive: true, supplierId: '5', unitId: '3', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-20T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '10', code: 'MAT-BOTTLE-1L', name: 'HDPE 1L Bottle & Cap', purchasePrice: 0.19, safetyStockQty: 20000, isActive: true, supplierId: '2', unitId: '3', companyId: '1', tenantId: '1', version: 1, createdAt: '2025-01-20T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const rawMaterialPrices: RawMaterialPrice[] = [
    { id: '1', materialId: '1', price: 0.88, priceDate: '2025-07-01', source: 'market index', material: { id: '1', name: 'Refined Cane Sugar', code: 'MAT-SUGAR' } },
    { id: '2', materialId: '1', price: 0.91, priceDate: '2026-01-01', source: 'supplier', material: { id: '1', name: 'Refined Cane Sugar', code: 'MAT-SUGAR' } },
    { id: '3', materialId: '1', price: 0.94, priceDate: '2026-07-01', source: 'supplier', material: { id: '1', name: 'Refined Cane Sugar', code: 'MAT-SUGAR' } },
    { id: '4', materialId: '2', price: 4.35, priceDate: '2025-09-01', source: 'supplier', material: { id: '2', name: 'Apple Juice Concentrate', code: 'MAT-CONCENTRATE' } },
    { id: '5', materialId: '2', price: 4.50, priceDate: '2026-03-01', source: 'supplier', material: { id: '2', name: 'Apple Juice Concentrate', code: 'MAT-CONCENTRATE' } },
    { id: '6', materialId: '2', price: 4.65, priceDate: '2026-09-01', source: 'market index', material: { id: '2', name: 'Apple Juice Concentrate', code: 'MAT-CONCENTRATE' } },
    { id: '7', materialId: '4', price: 1.38, priceDate: '2025-10-01', source: 'co-op contract', material: { id: '4', name: 'Grade A Raw Milk', code: 'MAT-RAW-MILK' } },
    { id: '8', materialId: '4', price: 1.44, priceDate: '2026-04-01', source: 'co-op contract', material: { id: '4', name: 'Grade A Raw Milk', code: 'MAT-RAW-MILK' } },
    { id: '9', materialId: '4', price: 1.48, priceDate: '2026-10-01', source: 'co-op contract', material: { id: '4', name: 'Grade A Raw Milk', code: 'MAT-RAW-MILK' } },
    { id: '10', materialId: '5', price: 5.10, priceDate: '2026-01-01', source: 'market index', material: { id: '5', name: 'Valencia Orange Concentrate', code: 'MAT-OJ-CONC' } },
    { id: '11', materialId: '5', price: 5.40, priceDate: '2026-08-01', source: 'market index', material: { id: '5', name: 'Valencia Orange Concentrate', code: 'MAT-OJ-CONC' } },
    { id: '12', materialId: '6', price: 2.38, priceDate: '2026-02-01', source: 'supplier', material: { id: '6', name: 'High-Oleic Sunflower Oil', code: 'MAT-OIL' } },
    { id: '13', materialId: '6', price: 2.55, priceDate: '2026-09-01', source: 'supplier', material: { id: '6', name: 'High-Oleic Sunflower Oil', code: 'MAT-OIL' } },
    { id: '14', materialId: '8', price: 1.22, priceDate: '2026-01-15', source: 'contract', material: { id: '8', name: 'Whole Grain Rolled Oats', code: 'MAT-OATS' } },
    { id: '15', materialId: '8', price: 1.28, priceDate: '2026-07-15', source: 'contract', material: { id: '8', name: 'Whole Grain Rolled Oats', code: 'MAT-OATS' } },
  ];

  const matMap = Object.fromEntries(materials.map((m) => [m.id, { id: m.id, code: m.code, name: m.name, purchasePrice: m.purchasePrice ?? 0 }]));

  const bomRecipes: DemoBomRecipe[] = [
    {
      id: '1',
      productId: '1',
      version: 'v2',
      lockVersion: 2,
      outputQty: 1,
      wastagePct: 2.0,
      laborCost: 0.14,
      overheadCost: 0.09,
      isActive: true,
      companyId: '1',
      tenantId: '1',
      product: products[0],
      createdAt: '2026-01-15T08:00:00.000Z',
      updatedAt: NOW_ISO,
      bomLines: [
        { id: '1', materialId: '2', qty: 0.06, qtyPerOutput: 0.06, unitCost: 4.65, wastagePct: 1.5, yieldPct: 98.5, costCategory: 'Raw Material', material: matMap['2'] },
        { id: '2', materialId: '1', qty: 0.03, qtyPerOutput: 0.03, unitCost: 0.94, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Raw Material', material: matMap['1'] },
        { id: '3', materialId: '3', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.09, wastagePct: 0.5, yieldPct: 99.5, costCategory: 'Packaging', material: matMap['3'] },
      ],
    },
    {
      id: '2',
      productId: '1',
      version: 'v1',
      lockVersion: 1,
      outputQty: 1,
      wastagePct: 2.5,
      laborCost: 0.15,
      overheadCost: 0.09,
      isActive: false,
      companyId: '1',
      tenantId: '1',
      product: products[0],
      createdAt: '2025-01-10T08:00:00.000Z',
      updatedAt: '2025-12-20T08:00:00.000Z',
      bomLines: [
        { id: '4', materialId: '2', qty: 0.065, qtyPerOutput: 0.065, unitCost: 4.35, wastagePct: 2.0, yieldPct: 98.0, costCategory: 'Raw Material', material: matMap['2'] },
        { id: '5', materialId: '1', qty: 0.035, qtyPerOutput: 0.035, unitCost: 0.88, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Raw Material', material: matMap['1'] },
        { id: '6', materialId: '3', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.08, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Packaging', material: matMap['3'] },
      ],
    },
    {
      id: '3',
      productId: '2',
      version: 'v1',
      lockVersion: 1,
      outputQty: 1,
      wastagePct: 1.5,
      laborCost: 0.22,
      overheadCost: 0.16,
      isActive: true,
      companyId: '1',
      tenantId: '1',
      product: products[1],
      createdAt: '2025-06-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
      bomLines: [
        { id: '7', materialId: '4', qty: 1.02, qtyPerOutput: 1.02, unitCost: 1.48, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Raw Material', material: matMap['4'] },
        { id: '8', materialId: '10', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.19, wastagePct: 0.5, yieldPct: 99.5, costCategory: 'Packaging', material: matMap['10'] },
      ],
    },
    {
      id: '4',
      productId: '3',
      version: 'v1',
      lockVersion: 1,
      outputQty: 1,
      wastagePct: 2.0,
      laborCost: 0.24,
      overheadCost: 0.18,
      isActive: true,
      companyId: '1',
      tenantId: '1',
      product: products[2],
      createdAt: '2025-09-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
      bomLines: [
        { id: '9', materialId: '5', qty: 0.28, qtyPerOutput: 0.28, unitCost: 5.40, wastagePct: 1.5, yieldPct: 98.5, costCategory: 'Raw Material', material: matMap['5'] },
        { id: '10', materialId: '1', qty: 0.04, qtyPerOutput: 0.04, unitCost: 0.94, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Raw Material', material: matMap['1'] },
        { id: '11', materialId: '10', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.19, wastagePct: 0.5, yieldPct: 99.5, costCategory: 'Packaging', material: matMap['10'] },
      ],
    },
    {
      id: '5',
      productId: '5',
      version: 'v1',
      lockVersion: 1,
      outputQty: 1,
      wastagePct: 3.2,
      laborCost: 0.18,
      overheadCost: 0.12,
      isActive: true,
      companyId: '1',
      tenantId: '1',
      product: products[4],
      createdAt: '2026-02-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
      bomLines: [
        { id: '12', materialId: '7', qty: 0.35, qtyPerOutput: 0.35, unitCost: 0.62, wastagePct: 3.0, yieldPct: 97.0, costCategory: 'Raw Material', material: matMap['7'] },
        { id: '13', materialId: '6', qty: 0.08, qtyPerOutput: 0.08, unitCost: 2.55, wastagePct: 2.0, yieldPct: 98.0, costCategory: 'Raw Material', material: matMap['6'] },
        { id: '14', materialId: '9', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.14, wastagePct: 0.5, yieldPct: 99.5, costCategory: 'Packaging', material: matMap['9'] },
      ],
    },
    {
      id: '6',
      productId: '7',
      version: 'v1',
      lockVersion: 1,
      outputQty: 1,
      wastagePct: 1.8,
      laborCost: 0.31,
      overheadCost: 0.22,
      isActive: true,
      companyId: '1',
      tenantId: '1',
      product: products[6],
      createdAt: '2026-03-10T08:00:00.000Z',
      updatedAt: NOW_ISO,
      bomLines: [
        { id: '15', materialId: '8', qty: 0.78, qtyPerOutput: 0.78, unitCost: 1.28, wastagePct: 1.5, yieldPct: 98.5, costCategory: 'Raw Material', material: matMap['8'] },
        { id: '16', materialId: '1', qty: 0.05, qtyPerOutput: 0.05, unitCost: 0.94, wastagePct: 1.0, yieldPct: 99.0, costCategory: 'Raw Material', material: matMap['1'] },
        { id: '17', materialId: '9', qty: 1.0, qtyPerOutput: 1.0, unitCost: 0.14, wastagePct: 0.5, yieldPct: 99.5, costCategory: 'Packaging', material: matMap['9'] },
      ],
    },
  ];

  const customerPriceLists: CustomerPriceList[] = [
    {
      id: '1',
      name: 'FY2026 BlueRiver Retail Price List',
      customerId: '1',
      customer: { id: '1', name: 'BlueRiver Markets', code: 'CUST-001' },
      fiscalYear: 2026,
      currencyCode: 'USD',
      version: 'v2',
      status: 'active',
      notes: 'Annual grocery contract rates',
      isActive: true,
      companyId: '1',
      lines: [
        {
          id: '1',
          productId: '1',
          product: { id: '1', name: 'Apple Juice 250ml', sku: 'PROD-JUICE' },
          monthlyPrices: Array.from({ length: 12 }, (_, idx) => ({ id: `pl1-${idx + 1}`, periodMonth: idx + 1, unitPrice: 1.40 })),
        },
        {
          id: '2',
          productId: '2',
          product: { id: '2', name: 'Full Cream Milk 1L', sku: 'PROD-MILK' },
          monthlyPrices: Array.from({ length: 12 }, (_, idx) => ({ id: `pl2-${idx + 1}`, periodMonth: idx + 1, unitPrice: 3.55 })),
        },
      ],
      createdAt: '2025-12-10T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '2',
      name: 'FY2026 Lakeside Wholesale Tier A',
      customerId: '2',
      customer: { id: '2', name: 'Lakeside Wholesale Group', code: 'CUST-002' },
      fiscalYear: 2026,
      currencyCode: 'USD',
      version: 'v1',
      status: 'active',
      notes: 'Volume pallet pricing',
      isActive: true,
      companyId: '1',
      lines: [
        {
          id: '3',
          productId: '3',
          product: { id: '3', name: 'Valencia Orange Juice 1L', sku: 'PROD-OJ' },
          monthlyPrices: Array.from({ length: 12 }, (_, idx) => ({ id: `pl3-${idx + 1}`, periodMonth: idx + 1, unitPrice: 3.95 })),
        },
      ],
      createdAt: '2025-12-15T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '3',
      name: 'FY2026 Keystone Northeast Schedule',
      customerId: '4',
      customer: { id: '4', name: 'Keystone Distributors', code: 'CUST-004' },
      fiscalYear: 2026,
      currencyCode: 'USD',
      version: 'v1',
      status: 'active',
      notes: 'Northeast distribution master rates',
      isActive: true,
      companyId: '1',
      lines: [],
      createdAt: '2026-01-05T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
  ];

  const customerMonthlyDiscounts: CustomerMonthlyDiscount[] = [
    { id: '1', customerId: '1', customer: { id: '1', name: 'BlueRiver Markets', code: 'CUST-001' }, fiscalYear: 2026, periodMonth: 6, discountPct: 4.5, fixedDiscountAmount: 1200, notes: 'Summer flyer rebate', version: 1, status: 'active', companyId: '1', createdAt: '2026-05-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', customerId: '2', customer: { id: '2', name: 'Lakeside Wholesale Group', code: 'CUST-002' }, fiscalYear: 2026, periodMonth: 9, discountPct: 5.0, fixedDiscountAmount: 2500, notes: 'Q3 pallet volume bonus', version: 1, status: 'active', companyId: '1', createdAt: '2026-08-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', customerId: '4', customer: { id: '4', name: 'Keystone Distributors', code: 'CUST-004' }, fiscalYear: 2026, periodMonth: 11, discountPct: 6.0, fixedDiscountAmount: 3000, notes: 'Holiday stocking allowance', version: 1, status: 'active', companyId: '1', createdAt: '2026-10-15T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', customerId: '5', customer: { id: '5', name: 'Redwood Foods Supply', code: 'CUST-005' }, fiscalYear: 2026, periodMonth: 12, discountPct: 3.5, fixedDiscountAmount: 1500, notes: 'Year-end loyalty rebate', version: 1, status: 'active', companyId: '1', createdAt: '2026-11-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const sectorMonthlyDiscounts: SectorMonthlyDiscount[] = [
    { id: '1', sectorId: '1', sector: { id: '1', name: 'Modern Retail Chains', code: 'RET' }, fiscalYear: 2026, periodMonth: 7, discountPct: 3.0, fixedDiscountAmount: 500, notes: 'Mid-year retail promo', version: 1, status: 'active', companyId: '1', createdAt: '2026-06-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', sectorId: '2', sector: { id: '2', name: 'Wholesale Distributors', code: 'WHS' }, fiscalYear: 2026, periodMonth: 10, discountPct: 4.0, fixedDiscountAmount: 1000, notes: 'Fall case-pack tier', version: 1, status: 'active', companyId: '1', createdAt: '2026-09-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', sectorId: '4', sector: { id: '4', name: 'National Key Accounts', code: 'NAT' }, fiscalYear: 2026, periodMonth: 12, discountPct: 5.5, fixedDiscountAmount: 2000, notes: 'Q4 key account rebate', version: 1, status: 'active', companyId: '1', createdAt: '2026-11-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const scenarios: Scenario[] = [
    {
      id: '1',
      companyId: '1',
      name: 'Sugar & Concentrate +12% Inflation',
      scenarioType: 'pessimistic',
      assumptions: {
        subtype: 'increase_material_prices',
        percentage: 12,
        materialIds: ['1', '2', '5'],
      },
      createdAt: '2026-02-10T09:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '2',
      companyId: '1',
      name: 'EUR/USD Rate Shift (-6%)',
      scenarioType: 'custom',
      assumptions: {
        subtype: 'currency_rate_change',
        fromCurrency: 'EUR',
        toCurrency: 'USD',
        newRate: 1.15,
        percentage: 6,
      },
      createdAt: '2026-03-14T11:30:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '3',
      companyId: '1',
      name: 'Q4 Retail Demand Softening (-10%)',
      scenarioType: 'pessimistic',
      assumptions: {
        subtype: 'demand_decrease',
        percentage: 10,
        productIds: ['1', '3', '5'],
      },
      createdAt: '2026-05-20T14:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '4',
      companyId: '1',
      name: 'Southwest Cold-Storage Expansion',
      scenarioType: 'optimistic',
      assumptions: {
        subtype: 'branch_expansion',
        siteName: 'Phoenix Cold Hub',
        revenueAmount: 360000,
        expenseAmount: 195000,
        revenueAccountId: '1',
        expenseAccountId: '8',
      },
      createdAt: '2026-07-08T10:15:00.000Z',
      updatedAt: NOW_ISO,
    },
  ];

  const makeAccountRef = (accId: string) => {
    const a = accounts.find((x) => x.id === accId)!;
    return { id: a.id, code: a.code, name: a.name, type: a.accountType, parentId: a.parentId ?? null };
  };

  // Build Budget Lines from MONTHLY_FINANCIALS
  const buildBudgetLines = (cycleId: string, year: number, months: number[]): BudgetLine[] => {
    const out: BudgetLine[] = [];
    let idx = 1;
    for (const pt of MONTHLY_FINANCIALS.filter((m) => m.fiscalYear === year && months.includes(m.month))) {
      const m = pt.month;
      out.push(
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '1', siteId: '1', costCenterId: '4', productId: '1', materialId: null, customerId: '1', periodMonth: m, quantity: Math.round(pt.budgetRevenue / 2.2), unitPrice: 2.2, amount: pt.budgetRevenue, notes: `FY${year} M${m} Sales Revenue`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('1') },
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '5', siteId: '1', costCenterId: '1', productId: '1', materialId: '2', customerId: null, periodMonth: m, quantity: Math.round(pt.budgetCogs / 1.2), unitPrice: 1.2, amount: pt.budgetCogs, notes: `FY${year} M${m} COGS`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('5') },
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '9', siteId: '3', costCenterId: '5', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.budgetSalaries, amount: pt.budgetSalaries, notes: `FY${year} M${m} Salaries`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('9') },
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '8', siteId: '2', costCenterId: '3', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.budgetRent, amount: pt.budgetRent, notes: `FY${year} M${m} Facility Lease`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('8') },
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '10', siteId: '3', costCenterId: '4', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.budgetMarketing, amount: pt.budgetMarketing, notes: `FY${year} M${m} Marketing`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('10') },
        { id: `${cycleId}-l${idx++}`, budgetCycleId: cycleId, accountId: '11', siteId: '1', costCenterId: '1', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.budgetUtilities, amount: pt.budgetUtilities, notes: `FY${year} M${m} Utilities`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('11') },
      );
    }
    return out;
  };

  const budgetCycles: BudgetCycle[] = [
    {
      id: '1',
      companyId: '1',
      name: 'FY2026 Annual Operating Budget',
      fiscalYear: 2026,
      periodType: 'annual',
      version: 2,
      status: 'approved',
      createdBy: 'Emily Brooks',
      approvedBy: 'Michael Carter',
      approvedAt: '2025-12-05T15:00:00.000Z',
      createdAt: '2025-11-12T09:00:00.000Z',
      updatedAt: '2025-12-05T15:00:00.000Z',
      budgetLines: buildBudgetLines('1', 2026, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    },
    {
      id: '2',
      companyId: '1',
      name: 'FY2026 Q3-Q4 Mid-Year Revised Budget',
      fiscalYear: 2026,
      periodType: 'quarterly',
      version: 1,
      status: 'submitted',
      createdBy: 'Emily Brooks',
      approvedBy: null,
      approvedAt: null,
      createdAt: '2026-06-18T10:30:00.000Z',
      updatedAt: '2026-06-22T14:00:00.000Z',
      budgetLines: buildBudgetLines('2', 2026, [7, 8, 9, 10, 11, 12]),
    },
    {
      id: '3',
      companyId: '1',
      name: 'FY2025 Annual Operating Budget',
      fiscalYear: 2025,
      periodType: 'annual',
      version: 1,
      status: 'locked',
      createdBy: 'Emily Brooks',
      approvedBy: 'Michael Carter',
      approvedAt: '2024-12-10T16:00:00.000Z',
      createdAt: '2024-11-05T09:00:00.000Z',
      updatedAt: '2026-01-20T09:00:00.000Z',
      budgetLines: buildBudgetLines('3', 2025, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    },
  ];

  // Build Forecast Lines from MONTHLY_FINANCIALS
  const buildForecastLines = (cycleId: string, year: number, months: number[]): ForecastLine[] => {
    const out: ForecastLine[] = [];
    let idx = 1;
    for (const pt of MONTHLY_FINANCIALS.filter((m) => m.fiscalYear === year && months.includes(m.month))) {
      const m = pt.month;
      out.push(
        { id: `${cycleId}-fl${idx++}`, forecastCycleId: cycleId, accountId: '1', siteId: '1', costCenterId: '4', productId: '1', materialId: null, customerId: '1', periodMonth: m, quantity: Math.round(pt.forecastRevenue / 2.2), unitPrice: 2.2, amount: pt.forecastRevenue, driverType: 'sales_growth', notes: `Rolling revenue forecast M${m}`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('1') },
        { id: `${cycleId}-fl${idx++}`, forecastCycleId: cycleId, accountId: '5', siteId: '1', costCenterId: '1', productId: '1', materialId: '2', customerId: null, periodMonth: m, quantity: Math.round(pt.forecastCogs / 1.2), unitPrice: 1.2, amount: pt.forecastCogs, driverType: 'rolling_avg', notes: `Rolling COGS forecast M${m}`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('5') },
        { id: `${cycleId}-fl${idx++}`, forecastCycleId: cycleId, accountId: '9', siteId: '3', costCenterId: '5', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.actualSalaries, amount: pt.actualSalaries, driverType: 'fixed', notes: `Payroll run-rate M${m}`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('9') },
        { id: `${cycleId}-fl${idx++}`, forecastCycleId: cycleId, accountId: '10', siteId: '3', costCenterId: '4', productId: null, materialId: null, customerId: null, periodMonth: m, quantity: 1, unitPrice: pt.actualMarketing, amount: pt.actualMarketing, driverType: 'pct_revenue', notes: `Trade spend forecast M${m}`, createdAt: NOW_ISO, updatedAt: NOW_ISO, account: makeAccountRef('10') },
      );
    }
    return out;
  };

  const forecastCycles: ForecastCycle[] = [
    {
      id: '1',
      companyId: '1',
      scenarioId: '1',
      name: 'FY2026 Full-Year Rolling Forecast',
      fiscalYear: 2026,
      basePeriod: '2026-09-30',
      method: 'rolling',
      status: 'approved',
      createdBy: 'Emily Brooks',
      approvedBy: 'Michael Carter',
      approvedAt: '2026-10-08T14:20:00.000Z',
      createdAt: '2026-10-02T09:00:00.000Z',
      updatedAt: '2026-10-08T14:20:00.000Z',
      forecastLines: buildForecastLines('1', 2026, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    },
    {
      id: '2',
      companyId: '1',
      scenarioId: '4',
      name: 'FY2026 Q4 Driver-Based Forecast',
      fiscalYear: 2026,
      basePeriod: '2026-09-30',
      method: 'driver_based',
      status: 'submitted',
      createdBy: 'Daniel Reyes',
      approvedBy: null,
      approvedAt: null,
      createdAt: '2026-11-01T11:00:00.000Z',
      updatedAt: '2026-11-04T16:10:00.000Z',
      forecastLines: buildForecastLines('2', 2026, [10, 11, 12]),
    },
    {
      id: '3',
      companyId: '1',
      scenarioId: '2',
      name: 'FY2026 H1 Baseline Forecast',
      fiscalYear: 2026,
      basePeriod: '2025-12-31',
      method: 'seasonal_adjusted',
      status: 'approved',
      createdBy: 'Emily Brooks',
      approvedBy: 'Michael Carter',
      approvedAt: '2026-01-12T10:00:00.000Z',
      createdAt: '2026-01-05T08:30:00.000Z',
      updatedAt: '2026-01-12T10:00:00.000Z',
      forecastLines: buildForecastLines('3', 2026, [1, 2, 3, 4, 5, 6]),
    },
    {
      id: '4',
      companyId: '1',
      scenarioId: '3',
      name: 'FY2025 Year-End Forecast',
      fiscalYear: 2025,
      basePeriod: '2025-09-30',
      method: 'rolling',
      status: 'locked',
      createdBy: 'Emily Brooks',
      approvedBy: 'Michael Carter',
      approvedAt: '2025-10-10T11:00:00.000Z',
      createdAt: '2025-10-03T09:00:00.000Z',
      updatedAt: '2026-01-15T09:00:00.000Z',
      forecastLines: buildForecastLines('4', 2025, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
    },
  ];

  const importMappings: ImportMapping[] = [
    {
      id: '1',
      companyId: '1',
      name: 'Northwind Standard GL Excel Template',
      sourceSystem: 'excel',
      importType: 'gl',
      mappingConfig: {
        accountCode: 'Account Code',
        transactionDate: 'Posting Date',
        amount: 'Amount (USD)',
        siteName: 'Site',
        costCenterCode: 'Cost Center',
        referenceNo: 'Reference',
      },
      skipErrors: false,
      isDefault: true,
      isActive: true,
      lastUsedAt: '2026-12-09T11:20:00.000Z',
      createdAt: '2025-01-15T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
    {
      id: '2',
      companyId: '1',
      name: 'Retail & Wholesale Sales CSV Mapping',
      sourceSystem: 'excel',
      importType: 'sales',
      mappingConfig: {
        accountCode: 'GL Account',
        transactionDate: 'Invoice Date',
        productSku: 'SKU',
        customerCode: 'Customer Code',
        quantity: 'Qty',
        unitPrice: 'Unit Price',
        amount: 'Net Sales',
        referenceNo: 'Invoice #',
      },
      skipErrors: false,
      isDefault: false,
      isActive: true,
      lastUsedAt: '2026-12-11T09:45:00.000Z',
      createdAt: '2025-02-01T08:00:00.000Z',
      updatedAt: NOW_ISO,
    },
  ];

  // Build Actual Imports: 1 pre-validated sample Excel import + 12 posted monthly imports for 2026
  const lastDayOfMonth = (y: number, m: number) => {
    const d = new Date(Date.UTC(y, m, 0));
    return d.toISOString().slice(0, 10);
  };

  const preValidatedSampleLines: ActualLine[] = [
    { id: 'sv-1', actualImportId: '100', accountId: '2', siteId: '1', costCenterId: '4', productId: '1', materialId: null, customerId: '1', transactionDate: '2026-12-05', quantity: 24500, unitPrice: 1.45, amount: 35525, referenceNo: 'INV-2026-1201', createdAt: '2026-12-11T09:45:00.000Z', updatedAt: '2026-12-11T09:45:00.000Z' },
    { id: 'sv-2', actualImportId: '100', accountId: '3', siteId: '1', costCenterId: '4', productId: '2', materialId: null, customerId: '2', transactionDate: '2026-12-06', quantity: 14800, unitPrice: 3.65, amount: 54020, referenceNo: 'INV-2026-1202', createdAt: '2026-12-11T09:45:00.000Z', updatedAt: '2026-12-11T09:45:00.000Z' },
    { id: 'sv-3', actualImportId: '100', accountId: '2', siteId: '5', costCenterId: '4', productId: '3', materialId: null, customerId: '4', transactionDate: '2026-12-07', quantity: 9600, unitPrice: 4.20, amount: 40320, referenceNo: 'INV-2026-1203', createdAt: '2026-12-11T09:45:00.000Z', updatedAt: '2026-12-11T09:45:00.000Z' },
    { id: 'sv-4', actualImportId: '100', accountId: '3', siteId: '1', costCenterId: '4', productId: '4', materialId: null, customerId: '3', transactionDate: '2026-12-08', quantity: 6200, unitPrice: 4.85, amount: 30070, referenceNo: 'INV-2026-1204', createdAt: '2026-12-11T09:45:00.000Z', updatedAt: '2026-12-11T09:45:00.000Z' },
    { id: 'sv-5', actualImportId: '100', accountId: '4', siteId: '5', costCenterId: '4', productId: '5', materialId: null, customerId: '5', transactionDate: '2026-12-09', quantity: 13116, unitPrice: 1.85, amount: 24265, referenceNo: 'INV-2026-1205', createdAt: '2026-12-11T09:45:00.000Z', updatedAt: '2026-12-11T09:45:00.000Z' },
  ];

  const posted2026Imports: ActualImport[] = MONTHLY_FINANCIALS.filter((m) => m.fiscalYear === 2026)
    .reverse()
    .map((pt) => {
      const mm = String(pt.month).padStart(2, '0');
      const impId = String(pt.month);
      const txDate = `2026-${mm}-15`;
      const lines: ActualLine[] = [
        { id: `al-${impId}-1`, actualImportId: impId, accountId: '1', siteId: '1', costCenterId: '4', productId: '1', materialId: null, customerId: '1', transactionDate: txDate, quantity: Math.round(pt.actualRevenue / 2.2), unitPrice: 2.2, amount: pt.actualRevenue, referenceNo: `REV-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
        { id: `al-${impId}-2`, actualImportId: impId, accountId: '5', siteId: '1', costCenterId: '1', productId: '1', materialId: '2', customerId: null, transactionDate: txDate, quantity: Math.round(pt.actualCogs / 1.2), unitPrice: 1.2, amount: pt.actualCogs, referenceNo: `COGS-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
        { id: `al-${impId}-3`, actualImportId: impId, accountId: '9', siteId: '3', costCenterId: '5', productId: null, materialId: null, customerId: null, transactionDate: `2026-${mm}-25`, quantity: 1, unitPrice: pt.actualSalaries, amount: pt.actualSalaries, referenceNo: `PAY-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
        { id: `al-${impId}-4`, actualImportId: impId, accountId: '8', siteId: '2', costCenterId: '3', productId: null, materialId: null, customerId: null, transactionDate: `2026-${mm}-01`, quantity: 1, unitPrice: pt.actualRent, amount: pt.actualRent, referenceNo: `RENT-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
        { id: `al-${impId}-5`, actualImportId: impId, accountId: '10', siteId: '3', costCenterId: '4', productId: null, materialId: null, customerId: null, transactionDate: txDate, quantity: 1, unitPrice: pt.actualMarketing, amount: pt.actualMarketing, referenceNo: `MKT-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
        { id: `al-${impId}-6`, actualImportId: impId, accountId: '11', siteId: '1', costCenterId: '1', productId: null, materialId: null, customerId: null, transactionDate: txDate, quantity: 1, unitPrice: pt.actualUtilities, amount: pt.actualUtilities, referenceNo: `UTIL-2026${mm}`, createdAt: `2026-${mm}-28T16:00:00.000Z`, updatedAt: `2026-${mm}-28T16:00:00.000Z` },
      ];
      return {
        id: impId,
        companyId: '1',
        sourceSystem: 'excel',
        mappingId: '1',
        importType: 'gl',
        periodFrom: `2026-${mm}-01`,
        periodTo: lastDayOfMonth(2026, pt.month),
        filePath: `Northwind_GL_Actuals_2026_${mm}.xlsx`,
        status: 'posted',
        errorLog: null,
        importedBy: 'Daniel Reyes',
        createdAt: `2026-${mm}-28T16:00:00.000Z`,
        updatedAt: `2026-${mm}-28T16:15:00.000Z`,
        actualLines: lines,
      };
    });

  const actualImports: ActualImport[] = [
    {
      id: '100',
      companyId: '1',
      sourceSystem: 'excel',
      mappingId: '2',
      importType: 'sales',
      periodFrom: '2026-12-01',
      periodTo: '2026-12-10',
      filePath: 'Northwind_Dec2026_Sales_Actuals_Validated.xlsx',
      status: 'validated',
      errorLog: null,
      importedBy: 'Daniel Reyes',
      createdAt: '2026-12-11T09:45:00.000Z',
      updatedAt: '2026-12-11T09:47:00.000Z',
      actualLines: preValidatedSampleLines,
    },
    ...posted2026Imports,
  ];

  const headcountPlans: HeadcountPlan[] = [
    { id: '1', budgetCycleId: '1', siteId: '1', costCenterId: '1', jobTitle: 'Line Production Operator', department: 'Production', employmentType: 'full_time', headcount: 24, periodMonth: 1, basicSalary: 3800, allowances: 350, socialInsurance: 420, totalCost: (3800 + 350 + 420) * 24, notes: 'Main Factory Columbus Shift A & B', createdAt: '2025-11-15T09:00:00.000Z', site: { id: '1', name: 'Main Factory' }, costCenter: { id: '1', name: 'Production Operations' } },
    { id: '2', budgetCycleId: '1', siteId: '1', costCenterId: '2', jobTitle: 'Packaging Machine Technician', department: 'Production', employmentType: 'full_time', headcount: 8, periodMonth: 2, basicSalary: 4600, allowances: 400, socialInsurance: 510, totalCost: (4600 + 400 + 510) * 8, notes: 'Aseptic bottling line specialists', createdAt: '2025-11-15T09:00:00.000Z', site: { id: '1', name: 'Main Factory' }, costCenter: { id: '2', name: 'Bottling & Packaging' } },
    { id: '3', budgetCycleId: '1', siteId: '5', costCenterId: '6', jobTitle: 'Quality Assurance Specialist', department: 'Quality', employmentType: 'full_time', headcount: 6, periodMonth: 3, basicSalary: 5400, allowances: 450, socialInsurance: 580, totalCost: (5400 + 450 + 580) * 6, notes: 'USDA & FDA plant compliance', createdAt: '2025-11-16T09:00:00.000Z', site: { id: '5', name: 'Plant 2' }, costCenter: { id: '6', name: 'Quality Assurance & R&D' } },
    { id: '4', budgetCycleId: '1', siteId: '2', costCenterId: '3', jobTitle: 'Cold Chain Logistics Coordinator', department: 'Logistics', employmentType: 'full_time', headcount: 9, periodMonth: 4, basicSalary: 4400, allowances: 350, socialInsurance: 480, totalCost: (4400 + 350 + 480) * 9, notes: 'Indianapolis distribution center', createdAt: '2025-11-16T09:00:00.000Z', site: { id: '2', name: 'Main Warehouse' }, costCenter: { id: '3', name: 'Cold Chain & Distribution' } },
    { id: '5', budgetCycleId: '1', siteId: '3', costCenterId: '4', jobTitle: 'Key Account Manager', department: 'Sales', employmentType: 'full_time', headcount: 6, periodMonth: 5, basicSalary: 6800, allowances: 950, socialInsurance: 720, totalCost: (6800 + 950 + 720) * 6, notes: 'Midwest & Northeast grocery banners', createdAt: '2025-11-17T09:00:00.000Z', site: { id: '3', name: 'HQ Office' }, costCenter: { id: '4', name: 'Sales & Commercial' } },
    { id: '6', budgetCycleId: '1', siteId: '3', costCenterId: '5', jobTitle: 'Senior FP&A Analyst', department: 'Finance', employmentType: 'full_time', headcount: 4, periodMonth: 6, basicSalary: 7200, allowances: 600, socialInsurance: 760, totalCost: (7200 + 600 + 760) * 4, notes: 'Chicago headquarters finance team', createdAt: '2025-11-17T09:00:00.000Z', site: { id: '3', name: 'HQ Office' }, costCenter: { id: '5', name: 'Finance & Administration' } },
    { id: '7', budgetCycleId: '1', siteId: '5', costCenterId: '1', jobTitle: 'Seasonal Packing Associate', department: 'Production', employmentType: 'seasonal', headcount: 10, periodMonth: 10, basicSalary: 2900, allowances: 200, socialInsurance: 310, totalCost: (2900 + 200 + 310) * 10, notes: 'Q4 holiday surge coverage', createdAt: '2025-11-18T09:00:00.000Z', site: { id: '5', name: 'Plant 2' }, costCenter: { id: '1', name: 'Production Operations' } },
  ];

  const productionPlans: ProductionPlan[] = [
    { id: '1', companyId: '1', siteId: '1', productId: '1', planSource: 'budget', fiscalYear: 2026, periodMonth: 10, plannedQty: 48000, actualQty: 49200, estimatedCost: 34560, actualCost: 35424, site: { id: '1', name: 'Main Factory' }, product: { id: '1', name: 'Apple Juice 250ml', sku: 'PROD-JUICE' } },
    { id: '2', companyId: '1', siteId: '1', productId: '2', planSource: 'budget', fiscalYear: 2026, periodMonth: 10, plannedQty: 22000, actualQty: 22850, estimatedCost: 45760, actualCost: 47528, site: { id: '1', name: 'Main Factory' }, product: { id: '2', name: 'Full Cream Milk 1L', sku: 'PROD-MILK' } },
    { id: '3', companyId: '1', siteId: '5', productId: '3', planSource: 'forecast', fiscalYear: 2026, periodMonth: 11, plannedQty: 18500, actualQty: 19100, estimatedCost: 43290, actualCost: 44694, site: { id: '5', name: 'Plant 2' }, product: { id: '3', name: 'Valencia Orange Juice 1L', sku: 'PROD-OJ' } },
    { id: '4', companyId: '1', siteId: '5', productId: '5', planSource: 'manual', fiscalYear: 2026, periodMonth: 12, plannedQty: 32000, actualQty: 31400, estimatedCost: 28480, actualCost: 27946, site: { id: '5', name: 'Plant 2' }, product: { id: '5', name: 'Sea Salt Potato Chips 80g', sku: 'PROD-CHIPS' } },
  ];

  const inventorySnapshots: InventorySnapshot[] = [
    { id: '1', siteId: '2', productId: '1', materialId: null, snapshotDate: '2026-11-30', qtyOnHand: 28400, inventoryValue: 20448, site: { id: '2', name: 'Main Warehouse' }, product: { id: '1', name: 'Apple Juice 250ml', sku: 'PROD-JUICE' }, material: null },
    { id: '2', siteId: '2', productId: '2', materialId: null, snapshotDate: '2026-11-30', qtyOnHand: 11200, inventoryValue: 23296, site: { id: '2', name: 'Main Warehouse' }, product: { id: '2', name: 'Full Cream Milk 1L', sku: 'PROD-MILK' }, material: null },
    { id: '3', siteId: '2', productId: '3', materialId: null, snapshotDate: '2026-11-30', qtyOnHand: 9800, inventoryValue: 22932, site: { id: '2', name: 'Main Warehouse' }, product: { id: '3', name: 'Valencia Orange Juice 1L', sku: 'PROD-OJ' }, material: null },
    { id: '4', siteId: '6', productId: '5', materialId: null, snapshotDate: '2026-11-30', qtyOnHand: 19500, inventoryValue: 17355, site: { id: '6', name: 'West Distribution Hub' }, product: { id: '5', name: 'Sea Salt Potato Chips 80g', sku: 'PROD-CHIPS' }, material: null },
    { id: '5', siteId: '6', productId: '6', materialId: null, snapshotDate: '2026-11-30', qtyOnHand: 14200, inventoryValue: 23856, site: { id: '6', name: 'West Distribution Hub' }, product: { id: '6', name: 'Frozen Mixed Vegetables 500g', sku: 'PROD-FROZEN' }, material: null },
    { id: '6', siteId: '1', productId: null, materialId: '1', snapshotDate: '2026-11-30', qtyOnHand: 6400, inventoryValue: 6016, site: { id: '1', name: 'Main Factory' }, product: null, material: { id: '1', name: 'Refined Cane Sugar', code: 'MAT-SUGAR' } },
    { id: '7', siteId: '1', productId: null, materialId: '2', snapshotDate: '2026-11-30', qtyOnHand: 4200, inventoryValue: 19530, site: { id: '1', name: 'Main Factory' }, product: null, material: { id: '2', name: 'Apple Juice Concentrate', code: 'MAT-CONCENTRATE' } },
    { id: '8', siteId: '1', productId: null, materialId: '4', snapshotDate: '2026-11-30', qtyOnHand: 9200, inventoryValue: 13616, site: { id: '1', name: 'Main Factory' }, product: null, material: { id: '4', name: 'Grade A Raw Milk', code: 'MAT-RAW-MILK' } },
    { id: '9', siteId: '5', productId: null, materialId: '6', snapshotDate: '2026-11-30', qtyOnHand: 3100, inventoryValue: 7905, site: { id: '5', name: 'Plant 2' }, product: null, material: { id: '6', name: 'High-Oleic Sunflower Oil', code: 'MAT-OIL' } },
    { id: '10', siteId: '5', productId: null, materialId: '8', snapshotDate: '2026-11-30', qtyOnHand: 5800, inventoryValue: 7424, site: { id: '5', name: 'Plant 2' }, product: null, material: { id: '8', name: 'Whole Grain Rolled Oats', code: 'MAT-OATS' } },
  ];

  const promotions: Promotion[] = [
    { id: '1', name: 'Summer Beverage Showcase 2026', description: 'End-cap display campaign across Midwest retail chains', productId: '1', customerId: '1', discountPct: '12', discountAmt: null, startDate: '2026-06-01', endDate: '2026-08-31', budgetAmt: '18500', actualCost: '17200', incrementalRevenue: '74500', roi: '333.1', isActive: false, product: { id: '1', name: 'Apple Juice 250ml' }, customer: { id: '1', name: 'BlueRiver Markets' } },
    { id: '2', name: 'Back-to-School Multipack Offer', description: '6-pack Apple Juice and Sea Salt Chips bundle', productId: '5', customerId: '3', discountPct: '15', discountAmt: null, startDate: '2026-08-15', endDate: '2026-09-30', budgetAmt: '12000', actualCost: '11400', incrementalRevenue: '48200', roi: '322.8', isActive: false, product: { id: '5', name: 'Sea Salt Potato Chips 80g' }, customer: { id: '3', name: 'Cedar Lane Grocers' } },
    { id: '3', name: 'Holiday Dairy & Breakfast Bundle', description: 'Q4 retail circular and pallet rebate', productId: '2', customerId: '2', discountPct: '10', discountAmt: null, startDate: '2026-11-15', endDate: '2026-12-31', budgetAmt: '22000', actualCost: '16800', incrementalRevenue: '68900', roi: '310.1', isActive: true, product: { id: '2', name: 'Full Cream Milk 1L' }, customer: { id: '2', name: 'Lakeside Wholesale Group' } },
    { id: '4', name: 'Northeast Orange Juice Launch', description: 'Introductory off-invoice case allowance', productId: '3', customerId: '4', discountPct: null, discountAmt: '4.50', startDate: '2026-10-01', endDate: '2026-12-31', budgetAmt: '15000', actualCost: '12900', incrementalRevenue: '51600', roi: '300.0', isActive: true, product: { id: '3', name: 'Valencia Orange Juice 1L' }, customer: { id: '4', name: 'Keystone Distributors' } },
  ];

  const kpiTargets: KpiTarget[] = [
    { id: '1', kpiName: 'Annual Revenue Target', kpiCategory: 'financial', fiscalYear: 2026, periodMonth: null, targetValue: 1850000, unit: 'USD', site: null },
    { id: '2', kpiName: 'Gross Margin Target', kpiCategory: 'financial', fiscalYear: 2026, periodMonth: null, targetValue: 46.5, unit: '%', site: null },
    { id: '3', kpiName: 'Net Profit Margin', kpiCategory: 'financial', fiscalYear: 2026, periodMonth: null, targetValue: 19.5, unit: '%', site: null },
    { id: '4', kpiName: 'EBITDA Margin', kpiCategory: 'financial', fiscalYear: 2026, periodMonth: null, targetValue: 26.0, unit: '%', site: null },
    { id: '5', kpiName: 'Main Factory OEE Yield', kpiCategory: 'production', fiscalYear: 2026, periodMonth: null, targetValue: 96.5, unit: '%', site: { id: '1', name: 'Main Factory' } },
    { id: '6', kpiName: 'Inventory Turnover', kpiCategory: 'operational', fiscalYear: 2026, periodMonth: null, targetValue: 9.0, unit: 'turns/yr', site: { id: '2', name: 'Main Warehouse' } },
    { id: '7', kpiName: 'On-Time In-Full Delivery', kpiCategory: 'sales', fiscalYear: 2026, periodMonth: null, targetValue: 97.0, unit: '%', site: null },
    { id: '8', kpiName: 'Annual Revenue Target', kpiCategory: 'financial', fiscalYear: 2025, periodMonth: null, targetValue: 1550000, unit: 'USD', site: null },
  ];

  const exchangeRates: ExchangeRate[] = [
    { id: '1', fromCurrency: 'EUR', toCurrency: 'USD', rate: 1.0865, rateDate: '2026-12-10', source: 'api', createdAt: NOW_ISO },
    { id: '2', fromCurrency: 'GBP', toCurrency: 'USD', rate: 1.2740, rateDate: '2026-12-10', source: 'api', createdAt: NOW_ISO },
    { id: '3', fromCurrency: 'CAD', toCurrency: 'USD', rate: 0.7285, rateDate: '2026-12-10', source: 'api', createdAt: NOW_ISO },
    { id: '4', fromCurrency: 'MXN', toCurrency: 'USD', rate: 0.0542, rateDate: '2026-12-10', source: 'api', createdAt: NOW_ISO },
    { id: '5', fromCurrency: 'EUR', toCurrency: 'USD', rate: 1.0790, rateDate: '2026-06-01', source: 'manual', createdAt: '2026-06-01T08:00:00.000Z' },
    { id: '6', fromCurrency: 'GBP', toCurrency: 'USD', rate: 1.2615, rateDate: '2026-06-01', source: 'manual', createdAt: '2026-06-01T08:00:00.000Z' },
  ];

  const approvals: Approval[] = [
    { id: '1', tenantId: '1', entityType: 'BudgetCycle', entityId: '2', stepOrder: 1, status: 'pending', requestedBy: 'Emily Brooks', approvedBy: null, approvedAt: null, comments: 'FY2026 Q3-Q4 Revised Budget awaiting CFO sign-off', createdAt: '2026-12-08T10:00:00.000Z', updatedAt: '2026-12-08T10:00:00.000Z' },
    { id: '2', tenantId: '1', entityType: 'ForecastCycle', entityId: '2', stepOrder: 1, status: 'pending', requestedBy: 'Daniel Reyes', approvedBy: null, approvedAt: null, comments: 'Q4 Driver-Based Forecast reflecting holiday volume lift', createdAt: '2026-12-09T14:20:00.000Z', updatedAt: '2026-12-09T14:20:00.000Z' },
    { id: '3', tenantId: '1', entityType: 'BudgetCycle', entityId: '1', stepOrder: 2, status: 'approved', requestedBy: 'Emily Brooks', approvedBy: 'Michael Carter', approvedAt: '2025-12-05T15:00:00.000Z', comments: 'Approved for FY2026 operating plan execution', createdAt: '2025-11-28T09:15:00.000Z', updatedAt: '2025-12-05T15:00:00.000Z' },
    { id: '4', tenantId: '1', entityType: 'ForecastCycle', entityId: '1', stepOrder: 1, status: 'approved', requestedBy: 'Emily Brooks', approvedBy: 'Michael Carter', approvedAt: '2026-10-08T14:20:00.000Z', comments: 'Q3 actuals rolled into FY2026 forecast', createdAt: '2026-10-03T11:30:00.000Z', updatedAt: '2026-10-08T14:20:00.000Z' },
    { id: '5', tenantId: '1', entityType: 'BudgetCycle', entityId: '3', stepOrder: 1, status: 'rejected', requestedBy: 'Olivia Grant', approvedBy: 'Michael Carter', approvedAt: '2026-04-12T16:45:00.000Z', comments: 'Trade promo spend exceeded 6% revenue guardrail — revise and resubmit', createdAt: '2026-04-10T10:00:00.000Z', updatedAt: '2026-04-12T16:45:00.000Z' },
  ];

  const notificationRules: NotificationRule[] = [
    { id: '1', companyId: '1', ruleName: 'Revenue Variance > 10%', triggerType: 'variance_pct', thresholdValue: 10, accountId: '1', siteId: null, notifyRoles: ['Super Admin', 'Chief Financial Officer (CFO)'], channel: 'system,email', isActive: true, createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '2', companyId: '1', ruleName: 'COGS Overspend > 6%', triggerType: 'variance_pct', thresholdValue: 6, accountId: '5', siteId: '1', notifyRoles: ['FP&A Manager', 'Production Manager'], channel: 'system,email', isActive: true, createdAt: '2025-02-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '3', companyId: '1', ruleName: 'Budget Approval Pending', triggerType: 'budget_approval', thresholdValue: null, accountId: null, siteId: null, notifyRoles: ['Chief Financial Officer (CFO)'], channel: 'system', isActive: true, createdAt: '2025-03-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '4', companyId: '1', ruleName: 'Excel Import Failure', triggerType: 'import_failed', thresholdValue: null, accountId: null, siteId: null, notifyRoles: ['Financial Analyst'], channel: 'system,email', isActive: true, createdAt: '2025-03-01T08:00:00.000Z', updatedAt: NOW_ISO },
    { id: '5', companyId: '1', ruleName: 'Gross Margin KPI Breach (< 44%)', triggerType: 'kpi_breach', thresholdValue: 44, accountId: null, siteId: null, notifyRoles: ['Chief Financial Officer (CFO)', 'FP&A Manager'], channel: 'system', isActive: true, createdAt: '2025-04-01T08:00:00.000Z', updatedAt: NOW_ISO },
  ];

  const notifications: Notification[] = [
    { id: '1', companyId: '1', ruleId: '3', userId: '1', title: 'Budget Approval Pending', body: 'FY2026 Q3-Q4 Mid-Year Revised Budget submitted by Emily Brooks is awaiting review.', channel: 'system', entityType: 'BudgetCycle', entityId: '2', status: 'sent', sentAt: '2026-12-11T10:15:00.000Z', readAt: null, createdAt: '2026-12-11T10:15:00.000Z' },
    { id: '2', companyId: '1', ruleId: '2', userId: '1', title: 'Raw Material Price Movement', body: 'Valencia Orange Concentrate increased +5.9% to $5.40/L at Orchard Valley Concentrates.', channel: 'system', entityType: 'Material', entityId: '5', status: 'sent', sentAt: '2026-12-10T16:40:00.000Z', readAt: null, createdAt: '2026-12-10T16:40:00.000Z' },
    { id: '3', companyId: '1', ruleId: '1', userId: '1', title: 'Excel Actuals Batch Validated', body: 'Northwind_Dec2026_Sales_Actuals_Validated.xlsx (5 rows) passed validation and is ready to post.', channel: 'system', entityType: 'ActualImport', entityId: '100', status: 'sent', sentAt: '2026-12-11T09:47:00.000Z', readAt: null, createdAt: '2026-12-11T09:47:00.000Z' },
    { id: '4', companyId: '1', ruleId: '3', userId: '1', title: 'Forecast Approved', body: 'FY2026 Full-Year Rolling Forecast was approved by Michael Carter.', channel: 'email', entityType: 'ForecastCycle', entityId: '1', status: 'read', sentAt: '2026-10-08T14:25:00.000Z', readAt: '2026-10-08T15:00:00.000Z', createdAt: '2026-10-08T14:25:00.000Z' },
  ];

  const alerts: Alert[] = [
    { id: '1', companyId: '1', userId: '1', title: 'Two financial plans awaiting CFO approval', description: 'FY2026 Q3-Q4 Revised Budget and Q4 Driver-Based Forecast are ready for review.', priority: 'high', severity: 'warning', category: 'approval', entityType: 'BudgetCycle', entityId: '2', actionUrl: '/approvals', isRead: false, isArchived: false, expiresAt: null, createdAt: '2026-12-11T10:15:00.000Z' },
    { id: '2', companyId: '1', userId: '1', title: 'December Sales Excel import validated', description: '5 sales actuals rows totaling $184,200 passed all validation rules and can now be posted.', priority: 'medium', severity: 'info', category: 'import', entityType: 'ActualImport', entityId: '100', actionUrl: '/actuals', isRead: false, isArchived: false, expiresAt: null, createdAt: '2026-12-11T09:47:00.000Z' },
    { id: '3', companyId: '1', userId: '1', title: 'Apple Juice Concentrate price trend +6.9% YoY', description: 'Monitor gross margin on PROD-JUICE; run Sugar & Concentrate inflation scenario.', priority: 'medium', severity: 'warning', category: 'production', entityType: 'Material', entityId: '2', actionUrl: '/raw-material-prices', isRead: false, isArchived: false, expiresAt: null, createdAt: '2026-12-10T16:40:00.000Z' },
    { id: '4', companyId: '1', userId: '1', title: 'YTD Revenue tracking +4.9% above FY2026 budget', description: 'Strong performance across BlueRiver Markets and Lakeside Wholesale Group.', priority: 'low', severity: 'success', category: 'budget', entityType: 'BudgetCycle', entityId: '1', actionUrl: '/variance', isRead: true, isArchived: false, expiresAt: null, createdAt: '2026-12-08T08:00:00.000Z' },
  ];

  // Rich audit log entries with real operator names and oldValues -> newValues diffs
  const auditLogs: DemoAuditLogRecord[] = [
    {
      id: '1012',
      tenantId: '1',
      userId: '3',
      userName: 'Emily Brooks',
      user: { id: '3', name: 'Emily Brooks' },
      entityType: 'BudgetCycle',
      entityId: '2',
      action: 'status_change',
      oldValues: { status: 'draft', totalRevenue: 942000 },
      newValues: { status: 'submitted', totalRevenue: 965000, submittedBy: 'Emily Brooks' },
      ipAddress: '10.24.18.42',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0',
      createdAt: '2026-12-11T14:22:00.000Z',
    },
    {
      id: '1011',
      tenantId: '1',
      userId: '4',
      userName: 'Daniel Reyes',
      user: { id: '4', name: 'Daniel Reyes' },
      entityType: 'ActualImport',
      entityId: '100',
      action: 'update',
      oldValues: { status: 'uploaded', validatedRows: 0 },
      newValues: { status: 'validated', validatedRows: 5, totalAmountUsd: 184200 },
      ipAddress: '10.24.18.55',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0',
      createdAt: '2026-12-11T09:47:00.000Z',
    },
    {
      id: '1010',
      tenantId: '1',
      userId: '6',
      userName: 'Ryan Mitchell',
      user: { id: '6', name: 'Ryan Mitchell' },
      entityType: 'BomRecipe',
      entityId: '1',
      action: 'update',
      oldValues: { version: 'v1', wastagePct: 2.5, laborCost: 0.15 },
      newValues: { version: 'v2', wastagePct: 2.0, laborCost: 0.14 },
      ipAddress: '10.24.19.12',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/131.0',
      createdAt: '2026-12-10T16:05:00.000Z',
    },
    {
      id: '1009',
      tenantId: '1',
      userId: '2',
      userName: 'Michael Carter',
      user: { id: '2', name: 'Michael Carter' },
      entityType: 'ForecastCycle',
      entityId: '1',
      action: 'status_change',
      oldValues: { status: 'submitted', approvedBy: null },
      newValues: { status: 'approved', approvedBy: 'Michael Carter' },
      ipAddress: '10.24.18.14',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/18.1',
      createdAt: '2026-12-09T11:30:00.000Z',
    },
    {
      id: '1008',
      tenantId: '1',
      userId: '5',
      userName: 'Olivia Grant',
      user: { id: '5', name: 'Olivia Grant' },
      entityType: 'CustomerPriceList',
      entityId: '1',
      action: 'update',
      oldValues: { version: 'v1', appleJuiceUnitPrice: 1.35, milkUnitPrice: 3.45 },
      newValues: { version: 'v2', appleJuiceUnitPrice: 1.40, milkUnitPrice: 3.55 },
      ipAddress: '10.24.18.71',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0',
      createdAt: '2026-12-08T15:18:00.000Z',
    },
    {
      id: '1007',
      tenantId: '1',
      userId: '1',
      userName: 'Alex Morgan',
      user: { id: '1', name: 'Alex Morgan' },
      entityType: 'Role',
      entityId: '3',
      action: 'update',
      oldValues: { name: 'FP&A Manager', permissions: { budget: true, forecast: true, reports: true } },
      newValues: { name: 'FP&A Manager', permissions: { budget: true, forecast: true, reports: true, analytics: true, scenarios: true } },
      ipAddress: '10.24.18.10',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0',
      createdAt: '2026-12-06T10:12:00.000Z',
    },
    {
      id: '1006',
      tenantId: '1',
      userId: '4',
      userName: 'Daniel Reyes',
      user: { id: '4', name: 'Daniel Reyes' },
      entityType: 'RawMaterialPrice',
      entityId: '6',
      action: 'create',
      oldValues: null,
      newValues: { materialCode: 'MAT-CONCENTRATE', price: 4.65, currency: 'USD', priceDate: '2026-09-01' },
      ipAddress: '10.24.18.55',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0',
      createdAt: '2026-12-04T13:45:00.000Z',
    },
    {
      id: '1005',
      tenantId: '1',
      userId: '3',
      userName: 'Emily Brooks',
      user: { id: '3', name: 'Emily Brooks' },
      entityType: 'Scenario',
      entityId: '4',
      action: 'create',
      oldValues: null,
      newValues: { name: 'Southwest Cold-Storage Expansion', scenarioType: 'optimistic', revenueAmount: 360000, expenseAmount: 195000 },
      ipAddress: '10.24.18.42',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0',
      createdAt: '2026-12-02T09:20:00.000Z',
    },
    {
      id: '1004',
      tenantId: '1',
      userId: '1',
      userName: 'Alex Morgan',
      user: { id: '1', name: 'Alex Morgan' },
      entityType: 'Site',
      entityId: '6',
      action: 'update',
      oldValues: { region: 'Southwest', address: '7100 Electric Ave, Reno, NV 89506' },
      newValues: { region: 'West', address: '7400 Electric Ave, Reno, NV 89506' },
      ipAddress: '10.24.18.10',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0',
      createdAt: '2026-11-29T17:02:00.000Z',
    },
    {
      id: '1003',
      tenantId: '1',
      userId: '2',
      userName: 'Michael Carter',
      user: { id: '2', name: 'Michael Carter' },
      entityType: 'Account',
      entityId: '10',
      action: 'update',
      oldValues: { name: 'Marketing Expense' },
      newValues: { name: 'Marketing & Trade Promotions' },
      ipAddress: '10.24.18.14',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/18.1',
      createdAt: '2026-11-24T12:10:00.000Z',
    },
  ];

  const orgSettings: DemoOrgSettings = {
    location: {
      country: 'US',
      city: 'Chicago',
      governorate: 'Illinois',
      address: '225 W Wacker Dr, Suite 1800, Chicago, IL 60606',
      postalCode: '60606',
    },
    tax: {
      commercialRegistration: 'IL-CORP-9048217',
      taxNumber: 'EIN-36-4829104',
    },
    einvoice: {
      enabled: true,
      country: 'US',
      environment: 'sandbox',
      etaClientId: '',
      etaClientSecret: '',
      activityCode: 'NAICS-311999',
      branchCode: 'HQ-CHI-01',
      invoiceTypes: [
        { code: 'INV', name: 'Standard Commercial Invoice', country: 'US', enabled: true },
        { code: 'CN', name: 'Credit Memo / Rebate Note', country: 'US', enabled: true },
        { code: 'DN', name: 'Debit Adjustment Note', country: 'US', enabled: true },
      ],
    },
  };

  const aiSettings: DemoAiSettings = {
    provider: 'google_gemini',
    apiKeyMasked: 'AIza••••••••••••••••DEMO',
    model: 'gemini-2.5-flash-lite',
    isEnabled: true,
    configured: true,
  };

  return {
    authUser,
    authTenant,
    tenants,
    companies,
    roles,
    users,
    sites,
    units,
    accounts,
    costCenters,
    suppliers,
    customerSectors,
    customers,
    productCategories,
    products,
    materials,
    rawMaterialPrices,
    bomRecipes,
    customerPriceLists,
    customerMonthlyDiscounts,
    sectorMonthlyDiscounts,
    scenarios,
    budgetCycles,
    forecastCycles,
    actualImports,
    importMappings,
    headcountPlans,
    productionPlans,
    inventorySnapshots,
    promotions,
    kpiTargets,
    exchangeRates,
    approvals,
    notificationRules,
    notifications,
    alerts,
    auditLogs,
    orgSettings,
    aiSettings,
    monthlyFinancials: MONTHLY_FINANCIALS.map((m) => ({ ...m })),
  };
}
