/**
 * Resolves a report cell when row keys were camelCased by the API
 * (DictionaryKeyPolicy) but column headers were not.
 */
export function getReportCellValue(
  row: Record<string, unknown>,
  column: string
): unknown {
  if (column in row) return row[column];
  if (column.length === 0) return undefined;
  const camelKey = column[0].toLowerCase() + column.slice(1);
  if (camelKey in row) return row[camelKey];
  return undefined;
}
