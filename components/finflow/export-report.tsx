"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"

export function ExportReport({ targetRef }: { targetRef: React.RefObject<HTMLElement> }) {
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    if (!targetRef.current) return
    setLoading(true)
    const root = document.documentElement
    try {
      // Enable hex fallback palette
      root.setAttribute("data-exporting", "true")
      // Wait a frame so styles apply
      await new Promise((r) => requestAnimationFrame(() => r(null)))

      const canvas = await html2canvas(targetRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: getComputedStyle(document.body).backgroundColor,
      })
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("p", "mm", "a4")
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = pageWidth
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight)
      } else {
        // paginate
        const pageCanvas = document.createElement("canvas")
        const pageCtx = pageCanvas.getContext("2d")!
        const pageHeightPx = Math.floor((canvas.width / pageWidth) * pageHeight)
        let sY = 0
        while (sY < canvas.height) {
          pageCanvas.width = canvas.width
          pageCanvas.height = Math.min(pageHeightPx, canvas.height - sY)
          pageCtx.drawImage(canvas, 0, sY, canvas.width, pageCanvas.height, 0, 0, canvas.width, pageCanvas.height)
          const pageImg = pageCanvas.toDataURL("image/png")
          pdf.addImage(pageImg, "PNG", 0, 0, imgWidth, (pageCanvas.height * imgWidth) / canvas.width)
          sY += pageCanvas.height
          if (sY < canvas.height) pdf.addPage()
        }
      }

      pdf.save("finflow-report.pdf")
    } catch (e) {
      console.log("[v0] Export error:", (e as Error).message)
    } finally {
      // Disable hex fallback palette
      root.removeAttribute("data-exporting")
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleExport} disabled={loading} className="bg-primary text-primary-foreground">
      {loading ? "Exporting..." : "Export PDF"}
    </Button>
  )
}
