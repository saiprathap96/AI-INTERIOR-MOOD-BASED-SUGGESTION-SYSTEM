import { useState, useCallback } from 'react'
import {
  Copy, Download, Share2, RefreshCw, FileText, Printer, CheckCheck, Loader2
} from 'lucide-react'
import FeedbackWidget from './FeedbackWidget'
import { useToast } from './ToastProvider'

// Simple markdown-to-HTML renderer for the mood board output
function renderMarkdown(text) {
  if (!text) return ''
  let html = text
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Tables
    .replace(/^\|(.+)\|$/gm, (match) => {
      const cells = match.slice(1, -1).split('|').map(c => c.trim())
      return `<tablerow>${cells.map(c => `<td>${c}</td>`).join('')}</tablerow>`
    })
    // Headers
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Horizontal rule
    .replace(/^---$/gm, '<hr>')
    // Unordered list items
    .replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>')
    // Ordered list items
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // Paragraphs (double newline)
    .split('\n\n')
    .map((block) => {
      block = block.trim()
      if (!block) return ''
      if (block.startsWith('<h2>') || block.startsWith('<h3>') || block.startsWith('<hr>')) return block
      if (block.startsWith('<li>')) return `<ul>${block}</ul>`
      if (block.startsWith('<tablerow>')) {
        const rows = block.split('\n')
        const header = rows[0].replace(/<tablerow>|<\/tablerow>/g, '')
          .replace(/<td>/g, '<th>').replace(/<\/td>/g, '</th>')
        const rest = rows.slice(1).filter(r => !r.match(/^[\|\-\s]+$/))
          .map(r => `<tr>${r.replace(/<tablerow>|<\/tablerow>/g, '')}</tr>`).join('')
        return `<table><thead><tr>${header}</tr></thead><tbody>${rest}</tbody></table>`
      }
      return `<p>${block.replace(/\n/g, '<br>')}</p>`
    })
    .join('\n')

  return html
}

export default function MoodBoardOutput({ output, inputs, onRegenerate }) {
  const addToast = useToast()
  const [copied, setCopied] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(output.aiResponse)
      setCopied(true)
      addToast('Output copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2500)
    } catch {
      addToast('Failed to copy. Please try manually.', 'error')
    }
  }, [output.aiResponse, addToast])

  const handleDownloadTxt = useCallback(() => {
    const content = [
      '═══════════════════════════════════════════════════',
      'SRI VENKATA SAI FURNITURE WORKS',
      'AI Interior Mood Board Suggestion',
      '═══════════════════════════════════════════════════',
      `Generated: ${new Date(output.createdAt).toLocaleString('en-IN')}`,
      `Room Type: ${inputs.roomType}`,
      `Colour: ${inputs.colourPreference}`,
      `Budget: ₹${Number(inputs.budget).toLocaleString('en-IN')}`,
      '───────────────────────────────────────────────────',
      '',
      output.aiResponse,
      '',
      '═══════════════════════════════════════════════════',
      'www.srivenkatasaifurnitureworks.com',
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `MoodBoard_${inputs.roomType.replace(/\s+/g, '_')}_${Date.now()}.txt`
    link.click()
    URL.revokeObjectURL(url)
    addToast('TXT file downloaded!', 'success')
  }, [output, inputs, addToast])

  const handleDownloadPdf = useCallback(async () => {
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageW = doc.internal.pageSize.getWidth()
      const margin = 20
      const maxW = pageW - margin * 2
      let y = 20

      const addLine = (text, fontSize = 10, style = 'normal', color = [30, 15, 0]) => {
        doc.setFontSize(fontSize)
        doc.setFont('helvetica', style)
        doc.setTextColor(...color)
        const lines = doc.splitTextToSize(text, maxW)
        lines.forEach((line) => {
          if (y > 270) { doc.addPage(); y = 20 }
          doc.text(line, margin, y)
          y += fontSize * 0.5 + 1
        })
      }

      // Header
      doc.setFillColor(61, 43, 31)
      doc.rect(0, 0, pageW, 40, 'F')
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(201, 169, 78)
      doc.text('Sri Venkata Sai Furniture Works', margin, 18)
      doc.setFontSize(10)
      doc.setTextColor(240, 230, 215)
      doc.text('AI Interior Mood Board Suggestion', margin, 27)
      doc.text(`Generated: ${new Date(output.createdAt).toLocaleString('en-IN')}`, margin, 35)
      y = 55

      // Inputs summary
      doc.setFillColor(245, 237, 224)
      doc.rect(margin, y - 5, maxW, 32, 'F')
      addLine(`Room Type: ${inputs.roomType}`, 9, 'normal', [90, 64, 48])
      addLine(`Colour Preference: ${inputs.colourPreference}`, 9, 'normal', [90, 64, 48])
      addLine(`Budget: ₹${Number(inputs.budget).toLocaleString('en-IN')}`, 9, 'normal', [90, 64, 48])
      y += 10

      // Content
      const lines = output.aiResponse.split('\n')
      lines.forEach((line) => {
        line = line.trim()
        if (!line) { y += 3; return }
        if (line.startsWith('## ')) {
          y += 5
          doc.setFillColor(61, 43, 31)
          doc.rect(margin, y - 4, maxW, 8, 'F')
          addLine(line.replace('## ', ''), 11, 'bold', [201, 169, 78])
          y += 3
        } else if (line.startsWith('### ')) {
          addLine(line.replace('### ', ''), 10, 'bold', [107, 63, 42])
        } else if (line.startsWith('**') && line.endsWith('**')) {
          addLine(line.replace(/\*\*/g, ''), 10, 'bold', [30, 15, 0])
        } else if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
          addLine('  • ' + line.slice(2), 9, 'normal', [30, 15, 0])
        } else if (line.startsWith('---')) {
          y += 3
          doc.setDrawColor(200, 185, 165)
          doc.line(margin, y, pageW - margin, y)
          y += 5
        } else {
          addLine(line, 9, 'normal', [30, 15, 0])
        }
      })

      // Footer
      const pageCount = doc.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setFontSize(8)
        doc.setTextColor(160, 140, 120)
        doc.text(`Page ${i} of ${pageCount} | Sri Venkata Sai Furniture Works | AI Mood Board`, margin, 290)
      }

      doc.save(`MoodBoard_${inputs.roomType.replace(/\s+/g, '_')}_${Date.now()}.pdf`)
      addToast('PDF downloaded successfully!', 'success')
    } catch (err) {
      console.error(err)
      addToast('PDF generation failed. Try downloading as TXT.', 'error')
    }
  }, [output, inputs, addToast])

  const handleShare = useCallback(async () => {
    const shareText = `🪑 Furniture Mood Board from Sri Venkata Sai Furniture Works\n\nRoom: ${inputs.roomType} | Colour: ${inputs.colourPreference} | Budget: ₹${Number(inputs.budget).toLocaleString('en-IN')}\n\n${output.aiResponse.slice(0, 300)}...`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'AI Furniture Mood Board', text: shareText })
      } catch { /* User cancelled */ }
    } else {
      await navigator.clipboard.writeText(shareText)
      addToast('Share text copied to clipboard!', 'success')
    }
  }, [output, inputs, addToast])

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      await onRegenerate()
    } finally {
      setRegenerating(false)
    }
  }

  const responseTime = output.responseTimeMs
    ? output.responseTimeMs < 1000
      ? `${output.responseTimeMs}ms`
      : `${(output.responseTimeMs / 1000).toFixed(1)}s`
    : null

  return (
    <div className="animate-fade-in-up">
      <div className="moodboard-output">
        {/* Header */}
        <div className="moodboard-header">
          <h2>✨ Your Furniture Mood Board</h2>
          <p>AI-powered suggestion for your perfect {inputs.roomType}</p>
          <div className="moodboard-meta">
            <span className="meta-badge">🏠 {inputs.roomType}</span>
            <span className="meta-badge">🎨 {inputs.colourPreference}</span>
            <span className="meta-badge">💰 ₹{Number(inputs.budget).toLocaleString('en-IN')}</span>
            {responseTime && <span className="meta-badge">⚡ {responseTime}</span>}
            {output.promptVersion && <span className="meta-badge">🤖 {output.promptVersion}</span>}
          </div>
        </div>

        {/* Content */}
        <div className="moodboard-content">
          <div
            className="moodboard-text"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(output.aiResponse) }}
          />
        </div>

        {/* Actions */}
        <div className="moodboard-actions">
          <button className="btn btn-outline btn-sm" onClick={handleCopy} id="copy-output-btn">
            {copied ? <CheckCheck size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleDownloadTxt} id="download-txt-btn">
            <FileText size={14} /> Download TXT
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleDownloadPdf} id="download-pdf-btn">
            <Download size={14} /> Download PDF
          </button>
          <button className="btn btn-outline btn-sm" onClick={handleShare} id="share-output-btn">
            <Share2 size={14} /> Share
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleRegenerate}
            disabled={regenerating}
            id="regenerate-btn"
          >
            {regenerating
              ? <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
              : <RefreshCw size={14} />}
            {regenerating ? 'Regenerating...' : 'Regenerate'}
          </button>
        </div>
      </div>

      {/* Feedback */}
      <FeedbackWidget generationId={output.id} />
    </div>
  )
}
