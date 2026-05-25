import type {
  GrowthPhase,
  Tree,
  TreeConditionStatus,
  TreeFormValues,
} from "./trees.types";

export function normalizeTreeRowLabel(rowLabel: string) {
  return rowLabel.trim().toUpperCase();
}

export function normalizeTreeColumnNumber(columnNumber: string | number) {
  const parsed = Number(String(columnNumber).trim());
  return Number.isFinite(parsed) ? Math.trunc(parsed) : NaN;
}

export function buildTreeDisplayCode(rowLabel: string, columnNumber: string | number) {
  const normalizedRow = normalizeTreeRowLabel(rowLabel);
  const normalizedColumn = normalizeTreeColumnNumber(columnNumber);

  if (!normalizedRow || Number.isNaN(normalizedColumn)) return "";

  return `${normalizedRow}-${String(normalizedColumn).padStart(2, "0")}`;
}

export function formatTreeDisplayCode(
  tree: Pick<Tree, "code" | "row_label" | "column_number">
) {
  return buildTreeDisplayCode(tree.row_label, tree.column_number) || tree.code;
}

export function formatTreePosition(
  tree: Pick<Tree, "row_label" | "column_number">
) {
  if (!tree.row_label || !tree.column_number) return "Posisi belum diisi";
  return `Baris ${tree.row_label} • Kolom ${String(tree.column_number).padStart(2, "0")}`;
}

function parseDateOnly(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return new Date(value);
  }

  return new Date(year, month - 1, day);
}

function getTodayDateOnly() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function getFullDayDiff(startDate: Date, endDate: Date) {
  const msPerDay = 86_400_000;
  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

  return Math.floor((end.getTime() - start.getTime()) / msPerDay);
}

function getFullMonthDiff(startDate: Date, endDate: Date) {
  let months =
    (endDate.getFullYear() - startDate.getFullYear()) * 12 +
    (endDate.getMonth() - startDate.getMonth());

  if (endDate.getDate() < startDate.getDate()) {
    months -= 1;
  }

  return Math.max(0, months);
}

export function calculatePlantAge(plantedAt?: string | null) {
  if (!plantedAt) return "Tanggal tanam belum diisi";

  const plantedDate = parseDateOnly(plantedAt);
  if (Number.isNaN(plantedDate.getTime())) {
    return "Tanggal tanam tidak valid";
  }

  const currentDate = getTodayDateOnly();

  if (plantedDate > currentDate) {
    return "Tanggal tanam belum terjadi";
  }

  const totalDays = getFullDayDiff(plantedDate, currentDate);

  if (totalDays < 30) {
    return `${totalDays} hari`;
  }

  const fullMonths = Math.max(1, getFullMonthDiff(plantedDate, currentDate));

  if (fullMonths < 12) {
    return `${fullMonths} bulan`;
  }

  const fullYears = Math.max(1, Math.floor(fullMonths / 12));
  return `${fullYears} tahun`;
}

export function getInitialGrowthPhaseFromPlantedAt(plantedAt?: string | null): GrowthPhase {
  if (!plantedAt) return "awal_tanam";

  const plantedDate = parseDateOnly(plantedAt);
  if (Number.isNaN(plantedDate.getTime())) return "awal_tanam";

  const currentDate = getTodayDateOnly();
  if (plantedDate > currentDate) return "awal_tanam";

  const fullMonths = getFullMonthDiff(plantedDate, currentDate);
  return fullMonths >= 3 ? "vegetatif" : "awal_tanam";
}

export function formatGrowthPhase(phase: GrowthPhase) {
  const map: Record<GrowthPhase, string> = {
    awal_tanam: "Awal Tanam",
    vegetatif: "Vegetatif",
    berbunga: "Berbunga",
    berbuah: "Berbuah",
    siap_panen: "Siap Panen",
    selesai_panen: "Selesai Panen",
  };

  return map[phase];
}

export function formatTreeCondition(condition: TreeConditionStatus) {
  const map: Record<TreeConditionStatus, string> = {
    sehat: "Sehat",
    perlu_perhatian: "Perlu Perhatian",
    terserang_hama: "Terserang Hama",
    terindikasi_penyakit: "Terindikasi Penyakit",
    rusak: "Rusak",
    mati: "Mati",
  };

  return map[condition];
}

export function mapTreeToFormValues(tree: Tree): TreeFormValues {
  return {
    row_label: tree.row_label ?? "A",
    column_number: tree.column_number ? String(tree.column_number) : "",
    variety: tree.variety ?? "",
    planted_at: tree.planted_at ?? "",
    current_growth_phase: tree.current_growth_phase ?? "awal_tanam",
    current_condition: tree.current_condition ?? "sehat",
    last_note: tree.last_note ?? "",
  };
}

export function validateTreeForm(values: TreeFormValues) {
  const errors: Partial<Record<keyof TreeFormValues, string>> = {};
  const normalizedRow = normalizeTreeRowLabel(values.row_label);
  const normalizedColumn = normalizeTreeColumnNumber(values.column_number);

  if (!normalizedRow) {
    errors.row_label = "Baris pohon wajib diisi.";
  } else if (!/^[A-Z]{1,4}$/.test(normalizedRow)) {
    errors.row_label = "Baris hanya boleh huruf A-Z, maksimal 4 karakter.";
  }

  if (!values.column_number.trim()) {
    errors.column_number = "Kolom pohon wajib diisi.";
  } else if (Number.isNaN(normalizedColumn) || normalizedColumn <= 0) {
    errors.column_number = "Kolom harus berupa angka positif.";
  }

  if (!values.variety.trim()) {
    errors.variety = "Varietas wajib diisi.";
  }

  if (values.planted_at.trim()) {
    const parsedDate = new Date(values.planted_at);
    const today = new Date();

    if (Number.isNaN(parsedDate.getTime())) {
      errors.planted_at = "Format tanggal harus YYYY-MM-DD.";
    }

    if (parsedDate > today) {
      errors.planted_at = "Tanggal tanam tidak boleh melebihi hari ini.";
    }
  }

  return errors;
}

export function isTreeFormValid(values: TreeFormValues) {
  return Object.keys(validateTreeForm(values)).length === 0;
}
