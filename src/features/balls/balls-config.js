export const MAX_BALL_COUNT = 30;

export function validateBallConfiguration(colors) {
  if (!Array.isArray(colors) || colors.length === 0) {
    return { error: 'Tambahkan sedikitnya satu jenis warna.', total: 0 };
  }

  const ids = new Set();
  const names = new Set();
  let total = 0;

  for (const color of colors) {
    const name = typeof color.label === 'string' ? color.label.trim() : '';
    const normalizedName = name.toLocaleLowerCase();

    if (!color.id || ids.has(color.id)) {
      return { error: 'Setiap jenis warna harus memiliki identitas yang unik.', total };
    }
    ids.add(color.id);

    if (!name || name.length > 24) {
      return { error: 'Nama warna wajib diisi dan maksimal 24 karakter.', total };
    }
    if (names.has(normalizedName)) {
      return { error: 'Nama warna tidak boleh sama.', total };
    }
    names.add(normalizedName);

    if (typeof color.css !== 'string' || !/^#[\da-f]{6}$/i.test(color.css)) {
      return { error: `Pilih warna yang valid untuk ${name}.`, total };
    }

    if (!Number.isInteger(color.count) || color.count < 0 || color.count > MAX_BALL_COUNT) {
      return { error: `Jumlah bola ${name} harus antara 0–${MAX_BALL_COUNT}.`, total };
    }

    total += color.count;
  }

  if (total < 1 || total > MAX_BALL_COUNT) {
    return {
      error: `Total bola harus antara 1–${MAX_BALL_COUNT}.`,
      total,
    };
  }

  return { error: '', total };
}
