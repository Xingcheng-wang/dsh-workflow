import type { IncomingMessage, ServerResponse } from 'node:http'

export type WebPeer = { readonly principal: { readonly kind: string } }

export const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

export type BodyResult =
  | { ok: true; value: unknown }
  | { ok: false; status: number; code: string; close?: boolean }

export interface ErrorOptions {
  message?: string
  details?: readonly string[]
  headers?: Record<string, string>
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): void {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers,
  })
  res.end(JSON.stringify(body))
}

export function sendError(
  res: ServerResponse,
  status: number,
  code: string,
  options: ErrorOptions = {},
): void {
  const body: Record<string, unknown> = { error: code }
  if (options.message !== undefined) body.message = options.message
  if (options.details !== undefined && options.details.length > 0) body.details = options.details
  sendJson(res, status, body, options.headers)
}

export function methodNotAllowed(res: ServerResponse, allow: string): void {
  sendError(res, 405, 'method-not-allowed', { headers: { allow } })
}

export async function readJson(
  req: IncomingMessage,
  limit: number,
): Promise<BodyResult> {
  const essence = String(req.headers['content-type'] ?? '')
    .split(';', 1)[0]
    .trim()
    .toLowerCase()
  if (essence !== 'application/json') {
    return { ok: false, status: 415, code: 'unsupported-media-type' }
  }
  const declared = Number(req.headers['content-length'] ?? Number.NaN)
  if (Number.isFinite(declared) && declared > limit) {
    req.resume()
    return { ok: false, status: 413, code: 'payload-too-large', close: true }
  }
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.byteLength
    if (size > limit) {
      req.resume()
      return { ok: false, status: 413, code: 'payload-too-large', close: true }
    }
    chunks.push(chunk)
  }
  if (size === 0) return { ok: false, status: 400, code: 'invalid-json' }
  try {
    return { ok: true, value: JSON.parse(Buffer.concat(chunks, size).toString('utf8')) }
  } catch {
    return { ok: false, status: 400, code: 'invalid-json' }
  }
}

export function decodeId(raw: string): string | null {
  try {
    const id = decodeURIComponent(raw)
    return ID_PATTERN.test(id) ? id : null
  } catch {
    return null
  }
}
