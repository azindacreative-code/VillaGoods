import { marked } from "marked"

const ALLOWED_TAGS = new Set([
    "P", "BR", "STRONG", "EM", "B", "I", "U", "S", "DEL",
    "CODE", "PRE", "BLOCKQUOTE", "UL", "OL", "LI", "HR", "A"
])

const SAFE_URL_PATTERN = /^(https?:|mailto:|\/)/i

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")

const sanitizeHtml = (html: string) => {
    if (typeof DOMParser === "undefined") {
        // Fallback non-browser: tampilkan sebagai teks biasa agar aman.
        return escapeHtml(html)
    }

    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html")
    const root = doc.body.firstElementChild

    if (!root) return ""

    const cleanNode = (node: Node): Node | null => {
        if (node.nodeType === Node.TEXT_NODE) {
            return document.createTextNode(node.textContent ?? "")
        }

        if (node.nodeType !== Node.ELEMENT_NODE) return null

        const element = node as HTMLElement
        const tag = element.tagName.toUpperCase()

        if (!ALLOWED_TAGS.has(tag)) {
            // Untuk tag yang tidak diizinkan, pertahankan teks isinya saja.
            const fragment = document.createDocumentFragment()
            Array.from(element.childNodes).forEach((child) => {
                const cleaned = cleanNode(child)
                if (cleaned) fragment.appendChild(cleaned)
            })
            return fragment
        }

        const cleanElement = document.createElement(tag.toLowerCase())

        if (tag === "A") {
            const href = element.getAttribute("href")?.trim() ?? ""
            if (SAFE_URL_PATTERN.test(href)) {
                cleanElement.setAttribute("href", href)
            }
            cleanElement.setAttribute("target", "_blank")
            cleanElement.setAttribute("rel", "noopener noreferrer nofollow")
        }

        Array.from(element.childNodes).forEach((child) => {
            const cleaned = cleanNode(child)
            if (cleaned) cleanElement.appendChild(cleaned)
        })

        return cleanElement
    }

    const output = document.createElement("div")
    Array.from(root.childNodes).forEach((child) => {
        const cleaned = cleanNode(child)
        if (cleaned) output.appendChild(cleaned)
    })

    return output.innerHTML
}

/**
 * Render teks markdown (dari notifikasi maintenance) menjadi HTML yang aman.
 * Mendukung format umum: bold, italic, link, list, code, blockquote, line break.
 */
export const renderMarkdown = (value: string | null | undefined) => {
    const text = (value ?? "").trim()
    if (!text) return ""

    const parsed = marked.parse(text, {
        gfm: true,
        breaks: true,
        async: false
    }) as string

    return sanitizeHtml(parsed)
}
