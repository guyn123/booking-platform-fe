export interface VnProvince {
  code: number;
  name: string;
  divisionType: string;
  wards: string[];
}

const PROVINCE_ALIASES: Record<number, string> = {
  1: 'hn ha noi hanoi',
  79: 'hcm tphcm tp hcm sai gon saigon ho chi minh',
  48: 'dn da nang danang',
  31: 'hp hai phong haiphong',
  92: 'ct can tho cantho',
  46: 'hue thua thien hue',
};

let cachedProvincesPromise: Promise<VnProvince[]> | null = null;

export function normalizeVietnameseSearch(input: string): string {
  if (!input) {
    return '';
  }
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripAdminPrefix(normalizedName: string): string {
  return normalizedName
    .replace(/^(thanh pho|tp\.?|tinh|phuong|xa|dac khu)\s+/, '')
    .trim();
}

export function getProvinceSearchKeywords(province: VnProvince): string {
  const alias = PROVINCE_ALIASES[province.code] ?? '';
  return `${province.name} ${alias}`.trim();
}

export function findProvinceByName(
  provinces: VnProvince[],
  cityName: string,
): VnProvince | undefined {
  const target = normalizeVietnameseSearch(cityName);
  if (!target) {
    return undefined;
  }

  const exact = provinces.find(
    province => normalizeVietnameseSearch(province.name) === target,
  );
  if (exact) {
    return exact;
  }

  const targetCore = stripAdminPrefix(target);
  return provinces.find(
    province =>
      stripAdminPrefix(normalizeVietnameseSearch(province.name)) === targetCore,
  );
}

export function loadVnAdminUnits(): Promise<VnProvince[]> {
  if (!cachedProvincesPromise) {
    cachedProvincesPromise = fetch('/data/vn-admin-units-v2.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(
            `Không thể tải danh mục hành chính Việt Nam (${response.status})`,
          );
        }
        return response.json() as Promise<VnProvince[]>;
      })
      .catch(error => {
        cachedProvincesPromise = null;
        throw error;
      });
  }

  return cachedProvincesPromise;
}
