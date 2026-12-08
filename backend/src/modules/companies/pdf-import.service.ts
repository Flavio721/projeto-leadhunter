import PDFParser from "pdf2json";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";

const MAX_PAGES = 50;
const MAX_TEXT_CHARS = 1_000_000;

interface PdfText { x: number; y: number; R: Array<{ T: string }> }
interface PdfPage { Texts: PdfText[] }
interface PdfDocument { Pages: PdfPage[] }
interface PdfCompany {
  name: string;
  industry?: string;
  address?: string;
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  website: string | null;
  hasWebsite: boolean | null;
  notes?: string;
}

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function decode(text: string): string {
  try { return decodeURIComponent(text); } catch { return text; }
}

function cellText(item: PdfText): string {
  return item.R.map((run) => decode(run.T)).join("").trim();
}

function websiteValue(raw: string | undefined): { website: string | null; hasWebsite: boolean | null } {
  if (!raw?.trim()) return { website: null, hasWebsite: null };
  const normalized = normalize(raw);
  if (/\b(nao|sem|inexistente|nao possui)\b/.test(normalized) || normalized.includes("sem site")) {
    return { website: null, hasWebsite: false };
  }
  const match = raw.match(/(?:https?:\/\/|www\.)[^\s,;|<>]+|\b(?:[a-z0-9-]+\.)+(?:com\.br|gov\.br|edu\.br|com|net|org|io)\b/i);
  if (!match) return { website: null, hasWebsite: /\b(sim|possui|tem site|website)\b/i.test(normalized) ? true : null };
  let website = match[0].replace(/[).,]+$/, "");
  if (!website.startsWith("http")) website = `https://${website}`;
  try {
    const parsed = new URL(website);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return { website: null, hasWebsite: null };
    return { website: parsed.toString(), hasWebsite: true };
  } catch {
    return { website: null, hasWebsite: null };
  }
}

function parseAddress(address: string): { city?: string; state?: string } {
  const withState = address.match(/(?:,|\||\s[-–])\s*([^,|]+?)\s*[-/]\s*([A-Z]{2})(?:\b|$)/i);
  if (withState) return { city: withState[1].trim(), state: withState[2].toUpperCase() };
  const afterPipe = address.match(/\|\s*([A-ZÀ-Ú][A-ZÀ-Úa-zà-ú' -]{2,})\s*$/);
  return afterPipe ? { city: afterPipe[1].trim() } : {};
}

function formatGoogleRating(value: string): string | undefined {
  const rating = value.match(/\b([0-5](?:[,.]\d)?)\b/);
  if (!rating) return undefined;
  const reviews = value.match(/\((\d[\d.,]*)\)/);
  return `Nota do Google: ${rating[1].replace(".", ",")}/5${reviews ? ` (${reviews[1]} avaliações)` : ""}.`;
}

const columnNames: Record<string, RegExp> = {
  number: /^#$/,
  name: /^nome$|^estabelecimento$|^empresa$/,
  industry: /^categoria$|^segmento$/,
  address: /^endere[cç]o$|^address$/,
  phone: /^telefone$|^contato$|^fone$/,
  site: /^site$|^website$/,
  rating: /^nota$|^avalia[cç][aã]o$|^desempenho$/,
};

function tableRows(document: PdfDocument): PdfCompany[] {
  const companies: PdfCompany[] = [];
  for (const page of document.Pages) {
    const items = page.Texts.map((item) => ({ ...item, text: cellText(item) }))
      .filter((item) => item.text)
      .sort((a, b) => a.y - b.y || a.x - b.x);
    const nameHeader = items.find((item) => columnNames.name.test(normalize(item.text)));
    if (!nameHeader) continue;
    const headers = items.filter((item) => Math.abs(item.y - nameHeader.y) < 0.08);
    const columns = headers.flatMap((item) => {
      const [key] = Object.entries(columnNames).find(([, pattern]) => pattern.test(normalize(item.text))) ?? [];
      return key ? [{ key, x: item.x }] : [];
    }).sort((a, b) => a.x - b.x);
    const nameColumn = columns.find((column) => column.key === "name");
    if (!nameColumn) continue;

    const starts = items.filter((item) => item.y > nameHeader.y && item.x < nameColumn.x - 0.2 && /^\d{1,3}$/.test(item.text));
    for (let index = 0; index < starts.length; index += 1) {
      const start = starts[index];
      const nextY = starts[index + 1]?.y ?? start.y + 1.3;
      const row = new Map<string, string[]>();
      for (const item of items) {
        if (item.y < start.y - 0.05 || item.y >= nextY - 0.05 || item.x < nameColumn.x - 0.2) continue;
        const columnIndex = columns.findIndex((column, columnIndex) => column.x <= item.x + 0.05 && (!columns[columnIndex + 1] || columns[columnIndex + 1].x > item.x + 0.05));
        const key = columns[columnIndex]?.key;
        if (!key || key === "number") continue;
        const values = row.get(key) ?? [];
        values.push(item.text);
        row.set(key, values);
      }

      const name = row.get("name")?.join(" ").replace(/\s+/g, " ").trim();
      if (!name || name.length > 180) continue;
      const address = row.get("address")?.join(" ").replace(/\s+/g, " ").trim();
      const site = websiteValue(row.get("site")?.join(" "));
      const ratingNote = formatGoogleRating(row.get("rating")?.join(" ") ?? "");
      const addressLocation = parseAddress(address ?? "");
      const industry = row.get("industry")?.join(" ").trim();
      const rawPhone = row.get("phone")?.join(" ") ?? "";
      const phone = rawPhone.match(/(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?(?:9?\d{4})[-.\s]?\d{4}/)?.[0];
      companies.push({
        name,
        ...(industry && !/^(patrocinado|nenhuma avalia[cç][aã]o)$/i.test(industry) ? { industry } : {}),
        ...(address ? { address } : {}),
        ...addressLocation,
        ...(phone ? { phone: phone.trim() } : {}),
        ...site,
        ...(ratingNote ? { notes: ratingNote } : {}),
      });
    }
  }
  const cities = [...new Set(companies.map((company) => company.city).filter((city): city is string => Boolean(city)))];
  const states = [...new Set(companies.map((company) => company.state).filter((state): state is string => Boolean(state)))];
  if (cities.length === 1) companies.forEach((company) => { company.city ??= cities[0]; });
  if (states.length === 1) companies.forEach((company) => { company.state ??= states[0]; });
  return companies;
}

const labels: Record<string, string[]> = {
  name: ["nome do estabelecimento", "nome fantasia", "estabelecimento", "empresa", "comercio", "comércio", "nome"],
  industry: ["categoria", "segmento"],
  address: ["endereco", "endereço", "address"],
  phone: ["telefone", "celular", "whatsapp", "fone"],
  email: ["e-mail", "email"],
  site: ["site", "website", "possui site", "tem site"],
  rating: ["nota", "avaliacao", "avaliação", "desempenho"],
  notes: ["observacoes", "observações", "notas"],
};

function labelledFields(block: string): Map<string, string> {
  const all = Object.entries(labels).flatMap(([key, names]) => names.map((name) => ({ key, name })));
  const escaped = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(?:^|[\\n|;])\\s*(${all.map(({ name }) => escaped(name)).sort((a, b) => b.length - a.length).join("|")})\\s*[:：=–-]\\s*`, "gim");
  const matches = [...block.matchAll(pattern)];
  const fields = new Map<string, string>();
  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const start = (match.index ?? 0) + match[0].length;
    const value = block.slice(start, matches[index + 1]?.index ?? block.length).replace(/[|;\s]+$/g, "").trim();
    const key = all.find(({ name }) => normalize(name) === normalize(match[1]))?.key;
    if (key && value) fields.set(key, value);
  }
  return fields;
}

function labelledRows(text: string): PdfCompany[] {
  const starts = [...text.matchAll(/^\s*(?:nome do estabelecimento|nome fantasia|estabelecimento|empresa|com[eé]rcio)\s*[:：=–-]/gim)]
    .map((match) => match.index ?? 0);
  const blocks = starts.length
    ? starts.map((start, index) => text.slice(start, starts[index + 1] ?? text.length))
    : text.split(/\n\s*\n+/).filter(Boolean);
  return blocks.flatMap((block) => {
    const fields = labelledFields(block);
    const name = fields.get("name")?.replace(/\s+/g, " ").trim();
    if (!name || name.length > 180) return [];
    const site = websiteValue(fields.get("site"));
    const address = fields.get("address")?.trim();
    const rawPhone = fields.get("phone") ?? "";
    const phone = rawPhone.match(/(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?(?:9?\d{4})[-.\s]?\d{4}/)?.[0];
    const email = fields.get("email")?.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0];
    const ratingNote = fields.get("rating") ? formatGoogleRating(fields.get("rating")!) : undefined;
    const notes = fields.get("notes")?.trim() ?? ratingNote;
    return [{
      name,
      ...(fields.get("industry") ? { industry: fields.get("industry") } : {}),
      ...(address ? { address, ...parseAddress(address) } : {}),
      ...(phone ? { phone: phone.trim() } : {}),
      ...(email ? { email } : {}),
      ...site,
      ...(notes ? { notes } : {}),
    }];
  });
}

function dedupe(companies: PdfCompany[]): PdfCompany[] {
  const seen = new Set<string>();
  return companies.filter((company) => {
    const key = normalize(company.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function parsePdf(buffer: Buffer): Promise<{ document: PdfDocument; text: string }> {
  if (buffer.length < 5 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new AppError("O arquivo enviado não parece ser um PDF válido.", 400);
  }
  const parser = new PDFParser(undefined, true);
  try {
    let document: PdfDocument | undefined;
    await new Promise<void>((resolve, reject) => {
      parser.once("pdfParser_dataReady", (data) => {
        if (data.Pages.length > MAX_PAGES) reject(new AppError("O PDF pode ter no máximo 50 páginas.", 400));
        else { document = data; resolve(); }
      });
      parser.once("pdfParser_dataError", (error) => reject(error instanceof Error ? error : error.parserError));
      parser.parseBuffer(buffer);
    });
    const text = parser.getRawTextContent().slice(0, MAX_TEXT_CHARS);
    if (!text.trim()) throw new AppError("Não encontrei texto legível no PDF. PDFs digitalizados como imagem precisam de OCR.", 422);
    if (!document) throw new AppError("O PDF está vazio ou não contém páginas legíveis.", 422);
    return { document, text };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Não foi possível ler este PDF. Verifique se ele está íntegro e sem senha.", 422);
  } finally {
    parser.destroy();
  }
}

export async function importPdf(buffer: Buffer, folderId?: string) {
  if (folderId && !await prisma.companyFolder.findUnique({ where: { id: folderId }, select: { id: true } })) {
    throw new AppError("A pasta selecionada não existe.", 404);
  }
  const { document, text } = await parsePdf(buffer);
  const companies = dedupe(tableRows(document));
  const matched = companies.length ? companies : dedupe(labelledRows(text.replace(/\r/g, "\n")));
  if (!matched.length) {
    throw new AppError("Não identifiquei estabelecimentos no PDF. Procure uma tabela com nomes de empresas ou campos identificados por rótulos.", 422);
  }

  const existing = await prisma.company.findMany({
    where: { name: { in: matched.map((company) => company.name), mode: "insensitive" } },
    select: { name: true },
  });
  const existingNames = new Set(existing.map((company) => normalize(company.name)));
  const fresh = matched.filter((company) => !existingNames.has(normalize(company.name)));
  if (!fresh.length) return { imported: 0, detected: matched.length };

  const result = await prisma.company.createMany({
    data: fresh.map((company) => ({
      name: company.name,
      website: company.website,
      domain: company.website ? new URL(company.website).hostname : null,
      industry: company.industry ?? "Importado de PDF",
      phone: company.phone,
      email: company.email,
      address: company.address,
      city: company.city,
      state: company.state,
      notes: company.notes,
      hasWebsite: company.hasWebsite,
      folderId,
    })),
    skipDuplicates: true,
  });
  return { imported: result.count, detected: matched.length };
}
