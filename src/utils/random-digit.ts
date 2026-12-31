const UINT32_RANGE = 0x1_0000_0000;

function randomIntegerBelow(maxExclusive: number): number {
  const limit = UINT32_RANGE - (UINT32_RANGE % maxExclusive);
  const buffer = new Uint32Array(1);

  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);

  return buffer[0] % maxExclusive;
}

export function randomNumberInRange(
  start: number,
  end: number,
  excludedNumbers: readonly number[] = [],
): number {
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start > end
  ) {
    throw new RangeError("Range nomor harus berupa bilangan bulat yang valid.");
  }

  const rangeSize = end - start + 1;
  if (rangeSize > UINT32_RANGE) {
    throw new RangeError("Range nomor terlalu besar untuk diundi.");
  }

  const excluded = [...new Set(excludedNumbers)]
    .filter(
      (number) =>
        Number.isSafeInteger(number) && number >= start && number <= end,
    )
    .sort((a, b) => a - b);
  const availableCount = rangeSize - excluded.length;

  if (availableCount === 0) {
    throw new RangeError("Semua nomor dalam range ini sudah menjadi pemenang.");
  }

  let number = start + randomIntegerBelow(availableCount);
  for (const excludedNumber of excluded) {
    if (excludedNumber > number) break;
    number += 1;
  }

  return number;
}

export function randomDigit(): string {
  return String(randomIntegerBelow(10));
}