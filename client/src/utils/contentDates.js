export function parseContentDate(value) {
  const raw = String(value || '').trim();
  if (!raw) return 0;
  let time = new Date(raw).getTime();
  if (Number.isNaN(time)) {
    const monthYear = raw.match(/^([A-Za-z]{3,12})\s+(\d{4})$/);
    if (monthYear) {
      time = new Date(`${monthYear[1]} 1, ${monthYear[2]}`).getTime();
    }
  }
  return Number.isNaN(time) ? 0 : time;
}

export function sortByDateDesc(items = [], getDate = (item) => item?.date || item?.createdAt) {
  return [...items].sort((a, b) => {
    const dateDiff = parseContentDate(getDate(b)) - parseContentDate(getDate(a));
    if (dateDiff !== 0) return dateDiff;
    return Number(b?.id || 0) - Number(a?.id || 0);
  });
}

export function sortResearchLatest(papers = []) {
  return sortByDateDesc(papers, (paper) => paper?.date || paper?.published || paper?.createdAt);
}
